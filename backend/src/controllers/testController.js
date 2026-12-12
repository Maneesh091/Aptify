import Topic from '../models/Topic.js';
import Test from '../models/Test.js';
import Attempt from '../models/Attempt.js';
import User from '../models/User.js';
import { SUBJECT_CATALOG } from '../data/subjectCatalog.js';
import { getQuestionsForExam, normalizeTopicKey } from '../services/questionService.js';
import { formatDateKey, resolveDailyThought } from '../services/thoughtService.js';

function buildMergedTopics(dbTopics = []) {
  const map = new Map();
  for (const item of SUBJECT_CATALOG) {
    const slug = normalizeTopicKey(item.name);
    map.set(slug, {
      _id: `catalog-${slug}`,
      name: item.name,
      slug,
      section: 'unified',
      description: item.description,
      subtopics: [...item.subtopics],
      isCatalog: true,
    });
  }

  for (const doc of dbTopics) {
    const slug = doc.slug || normalizeTopicKey(doc.name);
    const existing = map.get(slug);
    const mergedSubtopics = Array.from(
      new Set([...(existing?.subtopics || []), ...(doc.subtopics || [])].map((s) => s.trim()).filter(Boolean))
    );
    map.set(slug, {
      ...existing,
      ...doc,
      slug,
      subtopics: mergedSubtopics,
    });
  }

  return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
}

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

// Lists active core subjects with curated subtopics, merged with system catalog.
export async function listTopics(req, res, next) {
  try {
    const filter = { isActive: true };
    if (req.query.section === 'general' || req.query.section === 'course') {
      filter.section = req.query.section;
    }
    const dbTopics = await Topic.find(filter).sort({ name: 1 }).lean();
    let topics = buildMergedTopics(dbTopics);

    const query = String(req.query.q || '').trim().toLowerCase();
    if (query) {
      topics = topics.filter(
        (t) =>
          t.name.toLowerCase().includes(query) ||
          (t.subtopics || []).some((sub) => sub.toLowerCase().includes(query))
      );
    }

    res.json({ topics });
  } catch (err) {
    next(err);
  }
}

// Creates a new subject/topic with optional subtopics (Admin only).
export async function createTopic(req, res, next) {
  try {
    const { name, section = 'unified', description = '', subtopics = [] } = req.body;
    if (!name?.trim()) {
      return res.status(400).json({ message: 'Core subject name is required' });
    }

    const parsedSubtopics = (Array.isArray(subtopics) ? subtopics : String(subtopics || '').split(','))
      .map((s) => s.trim())
      .filter(Boolean);

    const slug = normalizeTopicKey(name);
    const existing = await Topic.findOne({ slug });
    if (existing) {
      return res.status(409).json({ message: 'Subject already exists' });
    }

    const topic = await Topic.create({
      name: name.trim(),
      slug,
      section,
      description: description.trim(),
      subtopics: parsedSubtopics,
    });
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

// Creates a timed test and optionally pre-warms its question bank (Admin only).
export async function createTest(req, res, next) {
  try {
    const {
      title,
      section = 'unified',
      topicLabel,
      subtopicLabel = '',
      difficulty = 'medium',
      description = '',
      durationMinutes = 15,
      questionCount = 5,
      isPublished = true,
      warmCache = false,
    } = req.body;

    if (!title?.trim() || !topicLabel?.trim()) {
      return res.status(400).json({ message: 'Title and core subject are required' });
    }

    const cleanTopic = topicLabel.trim();
    const cleanSubtopic = subtopicLabel.trim();
    const topicKey = normalizeTopicKey(cleanTopic);
    const subtopicKey = normalizeTopicKey(cleanSubtopic);
    const topicDoc = await Topic.findOne({ slug: topicKey }).lean();

    if (warmCache) {
      await getQuestionsForExam({
        section,
        topicLabel: cleanTopic,
        subtopicLabel: cleanSubtopic,
        difficulty,
        count: Number(questionCount) || 5,
      });
    }

    const test = await Test.create({
      title: title.trim(),
      section,
      topic: topicDoc?._id || null,
      topicKey,
      topicLabel: cleanTopic,
      subtopicKey,
      subtopicLabel: cleanSubtopic,
      difficulty,
      description: description.trim(),
      durationMinutes: Number(durationMinutes) || 15,
      questionCount: Number(questionCount) || 5,
      isPublished: Boolean(isPublished),
      publishedByAdmin: true,
      publishedAt: isPublished ? new Date() : null,
      createdBy: req.user._id,
    });

    res.status(201).json({ test });
  } catch (err) {
    next(err);
  }
}

// Lets a student launch a practice test from predefined core subjects + subtopics and enrolls them.
export async function createOnDemandExam(req, res, next) {
  try {
    const {
      section = 'unified',
      topicLabel,
      subtopicLabel,
      difficulty = 'medium',
      durationMinutes,
      questionCount = 5,
    } = req.body;

    const mergedTopics = buildMergedTopics(await Topic.find({ isActive: true }).lean());
    const matchedTopic = mergedTopics.find((t) => normalizeTopicKey(t.name) === normalizeTopicKey(topicLabel));
    if (!matchedTopic) {
      return res.status(400).json({ message: 'Please select a valid core subject from the suggested list' });
    }

    const matchedSubtopic = (matchedTopic.subtopics || []).find(
      (sub) => normalizeTopicKey(sub) === normalizeTopicKey(subtopicLabel)
    );
    if (!matchedSubtopic) {
      return res.status(400).json({ message: 'Please select a relevant subtopic from the suggested list' });
    }

    const topicKey = matchedTopic.slug;
    const subtopicKey = normalizeTopicKey(matchedSubtopic);
    const count = Math.max(3, Math.min(Number(questionCount) || 5, 25));
    const duration = Math.max(5, Math.min(Number(durationMinutes) || count * 2, 180));

    let test = await Test.findOne({
      topicKey,
      subtopicKey,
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
      test = await Test.create({
        title: `${matchedTopic.name} — ${matchedSubtopic}`,
        section,
        topic: topicDoc?._id || null,
        topicKey,
        topicLabel: matchedTopic.name,
        subtopicKey,
        subtopicLabel: matchedSubtopic,
        difficulty,
        description: `Timed ${matchedSubtopic} practice under ${matchedTopic.name}`,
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
    test.publishedByAdmin = true;
    if (test.isPublished) {
      test.publishedAt = new Date();
    }
    await test.save();
    res.json({ test });
  } catch (err) {
    next(err);
  }
}

// Lists recent admin-published tests as student notifications with unread status.
export async function listStudentNotifications(req, res, next) {
  try {
    const readAt = req.user.notificationsReadAt ? new Date(req.user.notificationsReadAt).getTime() : 0;
    const recent = await Test.find({ isPublished: true, publishedByAdmin: true })
      .select('title topicLabel subtopicLabel difficulty durationMinutes questionCount publishedAt createdAt')
      .sort({ publishedAt: -1, createdAt: -1 })
      .limit(15)
      .lean();

    const notifications = recent.map((item) => {
      const ts = new Date(item.publishedAt || item.createdAt).getTime();
      return {
        _id: item._id,
        title: item.title,
        topicLabel: item.topicLabel,
        subtopicLabel: item.subtopicLabel || '',
        difficulty: item.difficulty,
        questionCount: item.questionCount,
        durationMinutes: item.durationMinutes,
        publishedAt: item.publishedAt || item.createdAt,
        unread: ts > readAt,
      };
    });

    const unreadCount = notifications.filter((n) => n.unread).length;
    res.json({ notifications, unreadCount });
  } catch (err) {
    next(err);
  }
}

// Marks all student test notifications as read up to the current timestamp.
export async function markNotificationsRead(req, res, next) {
  try {
    const now = new Date();
    await User.updateOne({ _id: req.user._id }, { $set: { notificationsReadAt: now } });
    res.json({ ok: true, notificationsReadAt: now });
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

