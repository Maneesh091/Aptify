import User from '../models/User.js';
import Attempt from '../models/Attempt.js';
import QuestionCache from '../models/QuestionCache.js';
import { getQuestionsForExam, normalizeTopicKey } from '../services/questionService.js';

// Retrieves all students along with their enrolled tests and performance metrics.
export async function getStudentsOverview(_req, res, next) {
  try {
    const [students, attempts] = await Promise.all([
      User.find({ role: 'student' }).select('name email createdAt').sort({ createdAt: -1 }).lean(),
      Attempt.find({})
        .populate('test', 'title section topicLabel difficulty durationMinutes')
        .select('-assignedQuestions -answers')
        .sort({ updatedAt: -1 })
        .lean(),
    ]);

    const attemptsByStudent = new Map();
    for (const attempt of attempts) {
      const key = String(attempt.student);
      if (!attemptsByStudent.has(key)) attemptsByStudent.set(key, []);
      attemptsByStudent.get(key).push(attempt);
    }

    const data = students.map((s) => {
      const list = attemptsByStudent.get(String(s._id)) || [];
      const submitted = list.filter((a) => a.status === 'submitted');
      const avgPercentage =
        submitted.length > 0
          ? Math.round(submitted.reduce((sum, a) => sum + a.percentage, 0) / submitted.length)
          : null;

      return {
        ...s,
        enrolledCount: list.length,
        completedCount: submitted.length,
        avgPercentage,
        attempts: list,
      };
    });

    res.json({ students: data });
  } catch (err) {
    next(err);
  }
}

// Retrieves all student enrollments and scores for a specific test.
export async function getTestEnrollments(req, res, next) {
  try {
    const enrollments = await Attempt.find({ test: req.params.testId })
      .populate('student', 'name email')
      .select('-assignedQuestions -answers')
      .sort({ percentage: -1, updatedAt: -1 })
      .lean();

    res.json({ enrollments });
  } catch (err) {
    next(err);
  }
}

// Lists cached Groq questions and summary counts grouped by topic/course.
export async function getQuestionCache(req, res, next) {
  try {
    const filter = {};
    if (req.query.section === 'general' || req.query.section === 'course') {
      filter.section = req.query.section;
    }
    if (req.query.topicKey) {
      filter.topicKey = normalizeTopicKey(req.query.topicKey);
    }

    const [questions, summary] = await Promise.all([
      QuestionCache.find(filter).sort({ createdAt: -1 }).limit(100).lean(),
      QuestionCache.aggregate([
        {
          $group: {
            _id: { section: '$section', topicKey: '$topicKey', topicLabel: '$topicLabel', difficulty: '$difficulty' },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.section': 1, '_id.topicLabel': 1 } },
      ]),
    ]);

    res.json({ questions, summary });
  } catch (err) {
    next(err);
  }
}

// Pre-generates and caches Groq questions for a topic/course ahead of exams.
export async function warmQuestionCache(req, res, next) {
  try {
    const { section = 'general', topicLabel, difficulty = 'medium', count = 5 } = req.body;
    if (!['general', 'course'].includes(section) || !topicLabel?.trim()) {
      return res.status(400).json({ message: 'Valid section and topic/course label are required' });
    }

    const result = await getQuestionsForExam({
      section,
      topicLabel: topicLabel.trim(),
      difficulty,
      count: Math.max(1, Math.min(Number(count) || 5, 16)),
      forceRefresh: true,
    });

    res.status(201).json({ addedCount: result.questions.length, source: result.source });
  } catch (err) {
    next(err);
  }
}

// Clears either a single cached question or all questions for a topicKey.
export async function clearQuestionCache(req, res, next) {
  try {
    if (req.query.id) {
      await QuestionCache.findByIdAndDelete(req.query.id);
    } else if (req.query.topicKey) {
      await QuestionCache.deleteMany({ topicKey: normalizeTopicKey(req.query.topicKey) });
    } else {
      return res.status(400).json({ message: 'Provide id or topicKey to clear cache' });
    }
    res.json({ message: 'Cache cleared' });
  } catch (err) {
    next(err);
  }
}

