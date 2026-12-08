import Topic from '../models/Topic.js';
import Test from '../models/Test.js';
import Attempt from '../models/Attempt.js';
import { getQuestionsForExam, normalizeTopicKey } from '../services/questionService.js';
import { formatDateKey, resolveDailyThought } from '../services/thoughtService.js';

// Returns the preserved Thought of the Day for the requested date (no LLM call).
export async function getDailyThought(req, res, next) {
  try {
    const rawDate = String(req.query.date || '').trim();
    const dateKey = /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : formatDateKey();
    const result = await resolveDailyThought({ dateKey });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

// Lists active topics/courses, optionally filtered by section ('general' | 'course').
export async function listTopics(req, res, next) {
  try {
    const filter = { isActive: true };
    if (req.query.section === 'general' || req.query.section === 'course') {
      filter.section = req.query.section;
    }
    const topics = await Topic.find(filter).sort({ section: 1, name: 1 }).lean();
    res.json({ topics });
  } catch (err) {
    next(err);
  }
}

// Creates a new General Aptitude or Course-Specific topic (Admin only).
export async function createTopic(req, res, next) {
  try {
    const { name, section, description = '' } = req.body;
    if (!name?.trim() || !['general', 'course'].includes(section)) {
      return res.status(400).json({ message: 'Topic name and valid section (general/course) are required' });
    }

    const slug = normalizeTopicKey(name);
    const existing = await Topic.findOne({ slug });
    if (existing) {
      return res.status(409).json({ message: 'Topic already exists' });
    }

    const topic = await Topic.create({ name: name.trim(), slug, section, description: description.trim() });
    res.status(201).json({ topic });
  } catch (err) {
    next(err);
  }
}

// Deletes a topic (Admin only).
export async function deleteTopic(req, res, next) {
  try {
    await Topic.findByIdAndDelete(req.params.id);
    res.json({ message: 'Topic deleted' });
  } catch (err) {
    next(err);
  }
}

// Lists tests with enrollment counts and the logged-in student's attempt state.
export async function listTests(req, res, next) {
  try {
    const filter = {};
    if (req.user.role !== 'admin') filter.isPublished = true;
    if (req.query.section === 'general' || req.query.section === 'course') {
      filter.section = req.query.section;
    }
    if (req.query.topicKey) {
      filter.topicKey = normalizeTopicKey(req.query.topicKey);
    }

    const tests = await Test.find(filter).sort({ createdAt: -1 }).lean();
    const testIds = tests.map((t) => t._id);

    const [enrollmentCounts, myAttempts] = await Promise.all([
      Attempt.aggregate([
        { $match: { test: { $in: testIds } } },
        { $group: { _id: '$test', count: { $sum: 1 } } },
      ]),
      Attempt.find({ test: { $in: testIds }, student: req.user._id })
        .select('test status score totalQuestions percentage expiresAt')
        .lean(),
    ]);

    const countMap = new Map(enrollmentCounts.map((e) => [String(e._id), e.count]));
    const attemptMap = new Map(myAttempts.map((a) => [String(a.test), a]));

    const enriched = tests.map((t) => ({
      ...t,
      enrolledCount: countMap.get(String(t._id)) || 0,
      myAttempt: attemptMap.get(String(t._id)) || null,
    }));

    res.json({ tests: enriched });
  } catch (err) {
    next(err);
  }
}

// Creates a timed test and optionally pre-warms its Groq question cache (Admin only).
export async function createTest(req, res, next) {
  try {
    const {
      title,
      section,
      topicLabel,
      difficulty = 'medium',
      description = '',
      durationMinutes = 15,
      questionCount = 5,
      isPublished = true,
      warmCache = false,
    } = req.body;

    if (!title?.trim() || !['general', 'course'].includes(section) || !topicLabel?.trim()) {
      return res.status(400).json({ message: 'Title, section, and topic/course label are required' });
    }

    const topicKey = normalizeTopicKey(topicLabel);
    const topicDoc = await Topic.findOne({ slug: topicKey }).lean();

    if (warmCache) {
      await getQuestionsForExam({
        section,
        topicLabel: topicLabel.trim(),
        difficulty,
        count: Number(questionCount) || 5,
      });
    }

    const test = await Test.create({
      title: title.trim(),
      section,
      topic: topicDoc?._id || null,
      topicKey,
      topicLabel: topicLabel.trim(),
      difficulty,
      description: description.trim(),
      durationMinutes: Number(durationMinutes) || 15,
      questionCount: Number(questionCount) || 5,
      isPublished: Boolean(isPublished),
      createdBy: req.user._id,
    });

    res.status(201).json({ test });
  } catch (err) {
    next(err);
  }
}

// Lets a student launch a Section 1 or Section 2 exam for any topic/course and enrolls them.
export async function createOnDemandExam(req, res, next) {
  try {
    const {
      section = 'course',
      topicLabel,
      difficulty = 'medium',
      durationMinutes = 10,
      questionCount = 5,
    } = req.body;

    if (!['general', 'course'].includes(section) || !topicLabel?.trim()) {
      return res.status(400).json({ message: 'Valid section and topic/course name are required' });
    }

    const cleanLabel = topicLabel.trim();
    const topicKey = normalizeTopicKey(cleanLabel);
    const count = Math.max(3, Math.min(Number(questionCount) || 5, 15));
    const duration = Math.max(2, Math.min(Number(durationMinutes) || 10, 90));

    // Reuse an existing shared test if student hasn't attempted it, or create one.
    let test = await Test.findOne({
      section,
      topicKey,
      difficulty,
      questionCount: count,
      durationMinutes: duration,
      isPublished: true,
    });

    if (test) {
      const existingAttempt = await Attempt.findOne({ test: test._id, student: req.user._id });
      if (existingAttempt?.status === 'submitted') {
        test = null;
      }
    }

    if (!test) {
      const topicDoc = await Topic.findOne({ slug: topicKey }).lean();
      const prefix = section === 'general' ? 'General Aptitude' : 'Course Exam';
      test = await Test.create({
        title: `${prefix}: ${cleanLabel} (${difficulty})`,
        section,
        topic: topicDoc?._id || null,
        topicKey,
        topicLabel: cleanLabel,
        difficulty,
        description: `LLM-powered ${cleanLabel} assessment`,
        durationMinutes: duration,
        questionCount: count,
        isPublished: true,
        createdBy: req.user._id,
      });
    }

    let attempt = await Attempt.findOne({ test: test._id, student: req.user._id });
    if (!attempt) {
      attempt = await Attempt.create({ test: test._id, student: req.user._id });
    }

    res.status(201).json({ test, attempt });
  } catch (err) {
    next(err);
  }
}

// Toggles a test's published visibility (Admin only).
export async function togglePublishTest(req, res, next) {
  try {
    const test = await Test.findById(req.params.id);
    if (!test) return res.status(404).json({ message: 'Test not found' });

    test.isPublished = !test.isPublished;
    await test.save();
    res.json({ test });
  } catch (err) {
    next(err);
  }
}

// Deletes a test and its associated attempts (Admin only).
export async function deleteTest(req, res, next) {
  try {
    await Promise.all([
      Test.findByIdAndDelete(req.params.id),
      Attempt.deleteMany({ test: req.params.id }),
    ]);
    res.json({ message: 'Test deleted' });
  } catch (err) {
    next(err);
  }
}

