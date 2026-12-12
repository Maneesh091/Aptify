import Test from '../models/Test.js';
import Attempt from '../models/Attempt.js';
import { getQuestionsForExam } from '../services/questionService.js';
import { gradeAttempt, isAttemptExpired, sanitizeQuestionsForStudent } from '../services/gradingService.js';

const inFlightStarts = new Map();

export function mergeAnswerList(existing = [], incoming = []) {
  const answerMap = new Map(existing.map((a) => [String(a.questionId), a.selectedOptionIndex]));
  for (const item of incoming) {
    if (!item?.questionId) continue;
    if (item.selectedOptionIndex === null || item.selectedOptionIndex === undefined) {
      answerMap.delete(String(item.questionId));
      continue;
    }
    const idx = Number(item.selectedOptionIndex);
    if (Number.isInteger(idx) && idx >= 0 && idx <= 3) {
      answerMap.set(String(item.questionId), idx);
    }
  }
  return Array.from(answerMap.entries()).map(([questionId, selectedOptionIndex]) => ({
    questionId,
    selectedOptionIndex,
  }));
}

async function finalizeAttempt(attempt, reason = 'manual') {
  const submittedAt = new Date();
  const graded = gradeAttempt({
    assignedQuestions: attempt.assignedQuestions,
    answers: attempt.answers,
    startedAt: attempt.startedAt,
    submittedAt,
    reason,
  });

  // Atomic update prevents VersionError if manual submit and timer expiry race.
  await Attempt.findOneAndUpdate(
    { _id: attempt._id, status: { $ne: 'submitted' } },
    {
      $set: {
        status: 'submitted',
        submittedAt,
        answers: attempt.answers,
        score: graded.score,
        totalQuestions: graded.totalQuestions,
        percentage: graded.percentage,
        timeTakenSeconds: graded.timeTakenSeconds,
        submissionReason: graded.submissionReason,
      },
    }
  );

  return graded;
}

function formatActiveExamPayload(attempt) {
  return {
    attemptId: attempt._id,
    status: attempt.status,
    startedAt: attempt.startedAt,
    expiresAt: attempt.expiresAt,
    durationMinutes: attempt.test.durationMinutes,
    testTitle: attempt.test.title,
    section: attempt.test.section,
    topicLabel: attempt.test.topicLabel,
    subtopicLabel: attempt.test.subtopicLabel || '',
    questionSource: attempt.questionSource,
    questions: sanitizeQuestionsForStudent(attempt.assignedQuestions),
    answers: attempt.answers,
  };
}

// Enrolls the logged-in student into a published test (single attempt enforced).
export async function enrollInTest(req, res, next) {
  try {
    const test = await Test.findOne({ _id: req.params.testId, isPublished: true });
    if (!test) return res.status(404).json({ message: 'Published test not found' });

    const existing = await Attempt.findOne({ test: test._id, student: req.user._id });
    if (existing) {
      return res.json({ attempt: existing });
    }

    const attempt = await Attempt.create({ test: test._id, student: req.user._id });
    res.status(201).json({ attempt });
  } catch (err) {
    next(err);
  }
}

// Starts or resumes an enrolled test safely without duplicate Groq calls or VersionError.
export async function startAttempt(req, res, next) {
  const attemptKey = String(req.params.attemptId);

  try {
    let startTask = inFlightStarts.get(attemptKey);
    if (!startTask) {
      startTask = (async () => {
        const attempt = await Attempt.findOne({ _id: attemptKey, student: req.user._id }).populate('test');
        if (!attempt || !attempt.test) {
          return { status: 404, body: { message: 'Attempt not found' } };
        }

        if (attempt.status === 'submitted') {
          return {
            status: 400,
            body: { message: 'Test already submitted; retakes are not allowed', attemptId: attempt._id },
          };
        }

        if (attempt.status === 'in_progress') {
          if (isAttemptExpired(attempt.expiresAt)) {
            await finalizeAttempt(attempt, 'timer_expired');
            return {
              status: 400,
              body: { message: 'Timer expired; test auto-submitted', expired: true, attemptId: attempt._id },
            };
          }
          return { status: 200, body: formatActiveExamPayload(attempt) };
        }

        const { questions, source } = await getQuestionsForExam({
          section: attempt.test.section,
          topicLabel: attempt.test.topicLabel,
          subtopicLabel: attempt.test.subtopicLabel || '',
          difficulty: attempt.test.difficulty,
          count: attempt.test.questionCount,
        });

        const startedAt = new Date();
        const expiresAt = new Date(startedAt.getTime() + attempt.test.durationMinutes * 60_000);

        const updated = await Attempt.findOneAndUpdate(
          { _id: attempt._id, status: 'enrolled' },
          {
            $set: {
              assignedQuestions: questions,
              questionSource: source,
              status: 'in_progress',
              startedAt,
              expiresAt,
            },
          },
          { new: true }
        ).populate('test');

        const activeAttempt = updated || (await Attempt.findById(attempt._id).populate('test'));
        return { status: 200, body: formatActiveExamPayload(activeAttempt) };
      })().finally(() => {
        inFlightStarts.delete(attemptKey);
      });

      inFlightStarts.set(attemptKey, startTask);
    }

    const result = await startTask;
    res.status(result.status).json(result.body);
  } catch (err) {
    next(err);
  }
}

// Saves selected MCQ answers atomically while the test is in progress.
export async function saveAnswers(req, res, next) {
  try {
    const attempt = await Attempt.findOne({ _id: req.params.attemptId, student: req.user._id }).lean();
    if (!attempt) return res.status(404).json({ message: 'Attempt not found' });
    if (attempt.status !== 'in_progress') {
      return res.status(400).json({ message: 'Attempt is not currently active' });
    }

    if (isAttemptExpired(attempt.expiresAt)) {
      await finalizeAttempt(attempt, 'timer_expired');
      return res.status(400).json({ message: 'Timer expired; test auto-submitted', expired: true });
    }

    const merged = mergeAnswerList(attempt.answers, Array.isArray(req.body.answers) ? req.body.answers : []);
    await Attempt.updateOne({ _id: attempt._id, status: 'in_progress' }, { $set: { answers: merged } });

    res.json({ savedCount: merged.length });
  } catch (err) {
    next(err);
  }
}

// Submits and grades an active test (supports manual submit or timer expiry).
export async function submitAttempt(req, res, next) {
  try {
    const attempt = await Attempt.findOne({ _id: req.params.attemptId, student: req.user._id }).populate('test');
    if (!attempt) return res.status(404).json({ message: 'Attempt not found' });

    if (attempt.status === 'submitted') {
      return res.json({ attemptId: attempt._id, alreadySubmitted: true });
    }

    if (Array.isArray(req.body.answers)) {
      attempt.answers = mergeAnswerList(attempt.answers, req.body.answers);
    }

    const reason =
      req.body.reason === 'timer_expired' || isAttemptExpired(attempt.expiresAt)
        ? 'timer_expired'
        : 'manual';

    const graded = await finalizeAttempt(attempt, reason);
    res.json({ attemptId: attempt._id, ...graded });
  } catch (err) {
    next(err);
  }
}

// Returns the logged-in student's enrollment and performance history.
export async function getMyAttempts(req, res, next) {
  try {
    const attempts = await Attempt.find({ student: req.user._id })
      .populate('test', 'title section topicLabel subtopicLabel difficulty durationMinutes questionCount')
      .select('-assignedQuestions')
      .sort({ updatedAt: -1 })
      .lean();

    res.json({ attempts });
  } catch (err) {
    next(err);
  }
}

// Returns complete performance summary and question-by-question breakdown.
export async function getAttemptResult(req, res, next) {
  try {
    const query =
      req.user.role === 'admin'
        ? { _id: req.params.attemptId }
        : { _id: req.params.attemptId, student: req.user._id };

    const attempt = await Attempt.findOne(query)
      .populate('test', 'title section topicLabel subtopicLabel difficulty durationMinutes')
      .populate('student', 'name email');

    if (!attempt) return res.status(404).json({ message: 'Attempt not found' });

    if (attempt.status === 'in_progress' && isAttemptExpired(attempt.expiresAt)) {
      await finalizeAttempt(attempt, 'timer_expired');
      attempt.status = 'submitted';
    }

    if (attempt.status !== 'submitted') {
      return res.status(400).json({ message: 'Performance report is available only after submission' });
    }

    const graded = gradeAttempt({
      assignedQuestions: attempt.assignedQuestions,
      answers: attempt.answers,
      startedAt: attempt.startedAt,
      submittedAt: attempt.submittedAt || new Date(),
      reason: attempt.submissionReason || 'manual',
    });

    res.json({
      attemptId: attempt._id,
      test: attempt.test,
      student: attempt.student,
      questionSource: attempt.questionSource,
      startedAt: attempt.startedAt,
      submittedAt: attempt.submittedAt,
      ...graded,
    });
  } catch (err) {
    next(err);
  }
}
