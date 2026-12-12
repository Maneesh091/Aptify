import test from 'node:test';
import assert from 'node:assert/strict';
import { generateQuestions } from '../src/services/aiServiceClient.js';
import { normalizeTopicKey, resolveQuestionsWithCache } from '../src/services/questionCacheHelper.js';
import { resolveDailyThought } from '../src/services/thoughtService.js';
import { mergeAnswerList } from '../src/controllers/attemptController.js';
import { gradeAttempt, isAttemptExpired, sanitizeQuestionsForStudent } from '../src/services/gradingService.js';
import { generateSixDigitOtp, hashOtp, isValidEmail, verifyOtpHash } from '../src/services/otpService.js';

test('aiServiceClient posts topic, difficulty, count, and excludeQuestions to Python service', async () => {
  let seenUrl = '';
  let seenBody = null;

  const mockFetch = async (url, init) => {
    seenUrl = url;
    seenBody = JSON.parse(init.body);
    return {
      ok: true,
      json: async () => ({
        model: 'openai/gpt-oss-120b',
        questions: [
          {
            questionText: 'What is 2 + 2?',
            options: ['3', '4', '5', '6'],
            correctOptionIndex: 1,
            explanation: '2 + 2 equals 4.',
          },
        ],
      }),
    };
  };

  const result = await generateQuestions({
    topicLabel: 'Quantitative Aptitude',
    subtopicLabel: 'Percentages & Profit and Loss',
    difficulty: 'easy',
    count: 1,
    excludeQuestions: ['What is 1 + 1?'],
    serviceUrl: 'http://127.0.0.1:8000/',
    fetchFn: mockFetch,
  });

  assert.equal(seenUrl, 'http://127.0.0.1:8000/generate');
  assert.deepEqual(seenBody, {
    topicLabel: 'Quantitative Aptitude',
    subtopicLabel: 'Percentages & Profit and Loss',
    difficulty: 'easy',
    count: 1,
    excludeQuestions: ['What is 1 + 1?'],
  });
  assert.equal(result.questions.length, 1);
  assert.equal(result.model, 'openai/gpt-oss-120b');
});

test('aiServiceClient surfaces clear error when Python service fails or is unreachable', async () => {
  await assert.rejects(
    () =>
      generateQuestions({
        section: 'course',
        topicLabel: 'DBMS',
        fetchFn: async () => ({
          ok: false,
          status: 502,
          json: async () => ({ detail: 'GROQ_API_KEY is missing' }),
        }),
      }),
    /GROQ_API_KEY is missing/
  );

  await assert.rejects(
    () =>
      generateQuestions({
        section: 'course',
        topicLabel: 'DBMS',
        fetchFn: async () => {
          throw new Error('ECONNREFUSED');
        },
      }),
    /Python AI service unreachable/
  );
});

test('getQuestionsForExam serves from MongoDB cache first without calling Python AI', async () => {
  let aiCalled = false;
  const fakeDocs = Array.from({ length: 6 }, (_, i) => ({
    questionText: `Cached Q${i}`,
    options: ['A', 'B', 'C', 'D'],
    correctOptionIndex: 0,
    explanation: 'Cached explanation',
  }));

  const fakeCacheModel = {
    find: () => ({ lean: async () => fakeDocs }),
    insertMany: async () => [],
  };

  const result = await resolveQuestionsWithCache({
    section: 'general',
    topicLabel: 'Quantitative Analysis',
    count: 4,
    cacheModel: fakeCacheModel,
    generatorFn: async () => {
      aiCalled = true;
      return { questions: [], model: 'openai/gpt-oss-120b' };
    },
  });

  assert.equal(aiCalled, false);
  assert.equal(result.source, 'cache');
  assert.equal(result.questions.length, 4);
  assert.equal(normalizeTopicKey('Data Structures & Algorithms'), 'data-structures-algorithms');
});

test('resolveQuestionsWithCache passes existing questions as excludeQuestions and deduplicates inserts', async () => {
  const stored = [];
  let seenInput = null;

  const fakeCacheModel = {
    find: () => ({
      lean: async () => [
        { questionText: 'C1', options: ['A', 'B', 'C', 'D'], correctOptionIndex: 0, explanation: 'e1' },
        { questionText: 'C2', options: ['A', 'B', 'C', 'D'], correctOptionIndex: 1, explanation: 'e2' },
      ],
    }),
    insertMany: async (docs) => {
      stored.push(...docs);
      return docs;
    },
  };

  const result = await resolveQuestionsWithCache({
    section: 'unified',
    topicLabel: 'Operating Systems',
    subtopicLabel: "Deadlocks & Banker's Algorithm",
    difficulty: 'hard',
    count: 5,
    cacheModel: fakeCacheModel,
    generatorFn: async (input) => {
      seenInput = input;
      return {
        model: 'openai/gpt-oss-120b',
        questions: [
          { questionText: 'C1', options: ['A', 'B', 'C', 'D'], correctOptionIndex: 0, explanation: 'dup' },
          ...Array.from({ length: 3 }, (_, i) => ({
            questionText: `G${i}`,
            options: ['A', 'B', 'C', 'D'],
            correctOptionIndex: 2,
            explanation: 'e',
          })),
        ],
      };
    },
  });

  assert.equal(seenInput.count, 3);
  assert.equal(seenInput.subtopicLabel, "Deadlocks & Banker's Algorithm");
  assert.deepEqual(seenInput.excludeQuestions, ['C1', 'C2']);
  assert.equal(stored.length, 3);
  assert.equal(stored[0].topicKey, 'operating-systems');
  assert.equal(stored[0].subtopicKey, 'deadlocks-banker-s-algorithm');
  assert.equal(stored[0].questionKey, 'g0');
  assert.equal(result.source, 'mixed');
  assert.equal(result.questions.length, 5);
});

test('resolveQuestionsWithCache forwards existing stems even when forceRefresh is true', async () => {
  let seenExclude = null;
  const fakeCacheModel = {
    find: () => ({
      lean: async () => [
        { questionText: 'Old Q1', options: ['A', 'B', 'C', 'D'], correctOptionIndex: 0, explanation: 'e' },
      ],
    }),
    insertMany: async (docs) => docs,
  };

  const result = await resolveQuestionsWithCache({
    section: 'general',
    topicLabel: 'Verbal Aptitude',
    difficulty: 'medium',
    count: 2,
    forceRefresh: true,
    cacheModel: fakeCacheModel,
    generatorFn: async ({ excludeQuestions, count }) => {
      seenExclude = excludeQuestions;
      return {
        model: 'openai/gpt-oss-120b',
        questions: Array.from({ length: count }, (_, i) => ({
          questionText: `Fresh Q${i}`,
          options: ['A', 'B', 'C', 'D'],
          correctOptionIndex: 1,
          explanation: 'e',
        })),
      };
    },
  });

  assert.deepEqual(seenExclude, ['Old Q1']);
  assert.equal(result.source, 'groq');
  assert.equal(result.questions.length, 2);
});

test('gradingService strips answer keys for active tests and grades + checks expiry', () => {
  const assigned = [
    { _id: 'q1', questionText: 'Q1', options: ['A', 'B', 'C', 'D'], correctOptionIndex: 2, explanation: 'Because C' },
    { _id: 'q2', questionText: 'Q2', options: ['A', 'B', 'C', 'D'], correctOptionIndex: 0, explanation: 'Because A' },
  ];

  const sanitized = sanitizeQuestionsForStudent(assigned);
  assert.equal('correctOptionIndex' in sanitized[0], false);
  assert.equal('explanation' in sanitized[0], false);

  const startedAt = new Date('2026-01-01T10:00:00Z');
  const submittedAt = new Date('2026-01-01T10:03:00Z');
  const graded = gradeAttempt({
    assignedQuestions: assigned,
    answers: [{ questionId: 'q1', selectedOptionIndex: 2 }, { questionId: 'q2', selectedOptionIndex: 1 }],
    startedAt,
    submittedAt,
    reason: 'timer_expired',
  });

  assert.equal(graded.score, 1);
  assert.equal(graded.totalQuestions, 2);
  assert.equal(graded.percentage, 50);
  assert.equal(graded.timeTakenSeconds, 180);
  assert.equal(graded.submissionReason, 'timer_expired');
  assert.equal(isAttemptExpired(startedAt, startedAt.getTime() + 3000), true);
});

test('resolveDailyThought preserves one unique thought per date without repeating recent days', async () => {
  const store = new Map([
    ['2026-12-07', { dateKey: '2026-12-07', thought: 'Yesterday unique thought', author: 'Study Note' }],
  ]);

  const fakeModel = {
    findOne: ({ dateKey }) => ({ lean: async () => store.get(dateKey) || null }),
    find: () => ({
      sort: () => ({
        limit: () => ({ lean: async () => Array.from(store.values()) }),
      }),
    }),
    findOneAndUpdate: async ({ dateKey }, update) => {
      if (!store.has(dateKey)) store.set(dateKey, update.$setOnInsert);
      return store.get(dateKey);
    },
  };

  const bank = [
    { thought: 'Yesterday unique thought', author: 'Study Note' },
    { thought: 'Day two unique thought', author: 'Study Note' },
    { thought: 'Day three unique thought', author: 'Study Note' },
  ];

  const day1 = await resolveDailyThought({ dateKey: '2026-12-08', thoughtModel: fakeModel, thoughtsBank: bank });
  const day1Again = await resolveDailyThought({ dateKey: '2026-12-08', thoughtModel: fakeModel, thoughtsBank: bank });
  const day2 = await resolveDailyThought({ dateKey: '2026-12-09', thoughtModel: fakeModel, thoughtsBank: bank });

  assert.notEqual(day1.thought, 'Yesterday unique thought');
  assert.equal(day1Again.thought, day1.thought);
  assert.notEqual(day2.thought, day1.thought);
  assert.notEqual(day2.thought, 'Yesterday unique thought');
});

test('mergeAnswerList updates answers and deletes entries when selectedOptionIndex is null', () => {
  const initial = [
    { questionId: 'q1', selectedOptionIndex: 0 },
    { questionId: 'q2', selectedOptionIndex: 2 },
  ];
  const merged = mergeAnswerList(initial, [
    { questionId: 'q1', selectedOptionIndex: null },
    { questionId: 'q3', selectedOptionIndex: 1 },
  ]);
  assert.deepEqual(merged, [
    { questionId: 'q2', selectedOptionIndex: 2 },
    { questionId: 'q3', selectedOptionIndex: 1 },
  ]);
});

test('otpService generates 6-digit codes and verifies HMAC hashes bound to email', () => {
  for (let i = 0; i < 20; i += 1) {
    const code = generateSixDigitOtp();
    assert.match(code, /^\d{6}$/);
  }

  assert.equal(isValidEmail('student@aptify.dev'), true);
  assert.equal(isValidEmail('bad-email'), false);

  const hash = hashOtp('User@Example.com', '482913', 'unit-secret');
  assert.equal(verifyOtpHash('user@example.com', '482913', hash, 'unit-secret'), true);
  assert.equal(verifyOtpHash('user@example.com', '000000', hash, 'unit-secret'), false);
  assert.equal(verifyOtpHash('other@example.com', '482913', hash, 'unit-secret'), false);
});
