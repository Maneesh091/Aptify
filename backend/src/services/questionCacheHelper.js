import { generateQuestions } from './aiServiceClient.js';

// Normalizes topic/course names into consistent cache lookup slugs.
export function normalizeTopicKey(label = '') {
  return String(label)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function normalizeQuestionStem(text = '') {
  return String(text).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

// Fisher-Yates shuffle returning up to `count` random items.
export function pickShuffled(items, count) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

function toQuestionSnapshot(q) {
  return {
    questionText: q.questionText,
    options: q.options,
    correctOptionIndex: q.correctOptionIndex,
    explanation: q.explanation || '',
  };
}

// Serves shuffled questions from cache first, calling Python AI only for missing gaps.
export async function resolveQuestionsWithCache({
  section,
  topicLabel,
  difficulty = 'medium',
  count = 5,
  forceRefresh = false,
  cacheModel,
  generatorFn = generateQuestions,
}) {
  const topicKey = normalizeTopicKey(topicLabel);
  if (!topicKey) throw new Error('Valid topic or course name is required');

  const existing = await cacheModel.find({ section, topicKey, difficulty }).lean();
  const cached = forceRefresh ? [] : existing;

  if (cached.length >= count) {
    return {
      questions: pickShuffled(cached, count).map(toQuestionSnapshot),
      source: 'cache',
    };
  }

  const missingCount = count - cached.length;
  const excludeQuestions = existing.map((q) => q.questionText).filter(Boolean);
  const seenStems = new Set(excludeQuestions.map(normalizeQuestionStem));

  const { questions: generated, model } = await generatorFn({
    section,
    topicLabel,
    difficulty,
    count: missingCount,
    excludeQuestions,
  });

  const uniqueGenerated = generated.filter((q) => {
    const stem = normalizeQuestionStem(q.questionText);
    if (!stem || seenStems.has(stem)) return false;
    seenStems.add(stem);
    return true;
  });

  const savedDocs = uniqueGenerated.length
    ? await cacheModel.insertMany(
        uniqueGenerated.map((q) => ({
          section,
          topicKey,
          topicLabel: topicLabel.trim(),
          difficulty,
          questionText: q.questionText,
          options: q.options,
          correctOptionIndex: q.correctOptionIndex,
          explanation: q.explanation,
          model,
        }))
      )
    : [];

  const combined = [
    ...cached,
    ...savedDocs.map((doc) => (typeof doc.toObject === 'function' ? doc.toObject() : doc)),
  ];

  return {
    questions: pickShuffled(combined, count).map(toQuestionSnapshot),
    source: cached.length > 0 ? 'mixed' : 'groq',
  };
}
