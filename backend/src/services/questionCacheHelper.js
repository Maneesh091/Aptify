import { generateQuestions } from './aiServiceClient.js';

// Normalizes subject/topic names into consistent cache lookup slugs.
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

// Serves shuffled questions from cache first, calling Python AI only for missing gaps and preventing duplicates.
export async function resolveQuestionsWithCache({
  section = 'unified',
  topicLabel,
  subtopicLabel = '',
  difficulty = 'medium',
  count = 5,
  forceRefresh = false,
  cacheModel,
  generatorFn = generateQuestions,
}) {
  const topicKey = normalizeTopicKey(topicLabel);
  if (!topicKey) throw new Error('Valid core subject is required');

  const cleanSubtopic = String(subtopicLabel || '').trim();
  const subtopicKey = normalizeTopicKey(cleanSubtopic);
  const poolQuery = subtopicKey ? { topicKey, subtopicKey } : { topicKey };

  // Load all cached questions for this core subject + subtopic to block cross-difficulty duplicates.
  const existingAll = await cacheModel.find(poolQuery).lean();
  const matching = existingAll.filter((q) => !q.difficulty || q.difficulty === difficulty);
  const cached = forceRefresh ? [] : matching;

  if (cached.length >= count) {
    return {
      questions: pickShuffled(cached, count).map(toQuestionSnapshot),
      source: 'cache',
    };
  }

  const missingCount = count - cached.length;
  const excludeQuestions = existingAll.map((q) => q.questionText).filter(Boolean);
  const seenStems = new Set(excludeQuestions.map(normalizeQuestionStem));

  const { questions: generated, model } = await generatorFn({
    topicLabel,
    subtopicLabel: cleanSubtopic,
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

  let savedDocs = [];
  if (uniqueGenerated.length) {
    const docsToInsert = uniqueGenerated.map((q) => ({
      section,
      topicKey,
      topicLabel: topicLabel.trim(),
      subtopicKey,
      subtopicLabel: cleanSubtopic,
      difficulty,
      questionText: q.questionText,
      questionKey: normalizeQuestionStem(q.questionText),
      options: q.options,
      correctOptionIndex: q.correctOptionIndex,
      explanation: q.explanation,
      model,
    }));

    try {
      savedDocs = await cacheModel.insertMany(docsToInsert, { ordered: false });
    } catch (err) {
      if (err?.code === 11000 || Array.isArray(err?.writeErrors)) {
        savedDocs = Array.isArray(err?.insertedDocs) ? err.insertedDocs : [];
      } else {
        throw err;
      }
    }
  }

  const combined = [
    ...cached,
    ...savedDocs.map((doc) => (typeof doc.toObject === 'function' ? doc.toObject() : doc)),
  ];

  return {
    questions: pickShuffled(combined, count).map(toQuestionSnapshot),
    source: cached.length > 0 ? 'mixed' : 'groq',
  };
}
