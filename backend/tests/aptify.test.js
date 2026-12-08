import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_GROQ_MODEL,
  MAX_RETRIES,
  MAX_TOKENS_PER_SEC,
  TokenWindowLimiter,
  requestGroqCompletion,
} from '../../AI_Integration/groqClient.js';
import { parseAndValidateQuestions } from '../../AI_Integration/questionValidator.js';
import { normalizeTopicKey, resolveQuestionsWithCache } from '../src/services/questionCacheHelper.js';
import { gradeAttempt, isAttemptExpired, sanitizeQuestionsForStudent } from '../src/services/gradingService.js';

test('Groq defaults match openai/gpt-oss-120b, 8000 TPS limit, and 1 max retry', () => {
  assert.equal(DEFAULT_GROQ_MODEL, 'openai/gpt-oss-120b');
  assert.equal(MAX_TOKENS_PER_SEC, 8000);
  assert.equal(MAX_RETRIES, 1);
});

test('requestGroqCompletion retries at most once on failure and succeeds on retry', async () => {
  let calls = 0;
  const mockFetch = async () => {
    calls += 1;
    if (calls === 1) {
      return { ok: false, status: 503, text: async () => 'temporary error' };
    }
    return {
      ok: true,
      json: async () => ({
        choices: [
          {
            message: {
              content: JSON.stringify({
                questions: [
                  {
                    questionText: 'What is 2 + 2?',
                    options: ['3', '4', '5', '6'],
                    correctOptionIndex: 1,
                    explanation: '2 + 2 equals 4.',
                  },
                ],
              }),
            },
          },
        ],
      }),
    };
  };

  const limiter = new TokenWindowLimiter(8000);
  const parsed = await requestGroqCompletion({
    apiKey: 'test-key',
    systemPrompt: 'sys',
    userPrompt: 'usr',
    maxTokens: 500,
    fetchFn: mockFetch,
    limiter,
    parseFn: parseAndValidateQuestions,
  });

  assert.equal(calls, 2);
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].correctOptionIndex, 1);
});

test('requestGroqCompletion stops after 1 retry when errors persist', async () => {
  let calls = 0;
  const failingFetch = async () => {
    calls += 1;
    return { ok: false, status: 429, text: async () => 'rate limit' };
  };

  const limiter = new TokenWindowLimiter(8000);
  await assert.rejects(
    () =>
      requestGroqCompletion({
        apiKey: 'test-key',
        systemPrompt: 'sys',
        userPrompt: 'usr',
        maxTokens: 500,
        fetchFn: failingFetch,
        limiter,
      }),
    /Groq API error \(429\)/
  );

  assert.equal(calls, 2);
});

test('getQuestionsForExam serves from MongoDB cache first without calling Groq', async () => {
  let groqCalled = false;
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
      groqCalled = true;
      return { questions: [], model: DEFAULT_GROQ_MODEL };
    },
  });

  assert.equal(groqCalled, false);
  assert.equal(result.source, 'cache');
  assert.equal(result.questions.length, 4);
  assert.equal(normalizeTopicKey('Data Structures & Algorithms'), 'data-structures-algorithms');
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


test('resolveQuestionsWithCache calls Groq only for missing questions and caches them', async () => {
  const stored = [];
  let requestedCount = 0;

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
    section: 'course',
    topicLabel: 'Operating Systems',
    difficulty: 'hard',
    count: 5,
    cacheModel: fakeCacheModel,
    generatorFn: async ({ count }) => {
      requestedCount = count;
      return {
        model: DEFAULT_GROQ_MODEL,
        questions: Array.from({ length: count }, (_, i) => ({
          questionText: `G${i}`,
          options: ['A', 'B', 'C', 'D'],
          correctOptionIndex: 2,
          explanation: 'e',
        })),
      };
    },
  });

  assert.equal(requestedCount, 3);
  assert.equal(stored.length, 3);
  assert.equal(stored[0].topicKey, 'operating-systems');
  assert.equal(result.source, 'mixed');
  assert.equal(result.questions.length, 5);
});

test('requestGroqCompletion sends reasoning_effort low & max_completion_tokens for gpt-oss and recovers from 400 json_validate_failed in 1 retry', async () => {
  const seenBodies = [];
  const mockFetch = async (_url, init) => {
    const body = JSON.parse(init.body);
    seenBodies.push(body);
    if (seenBodies.length === 1) {
      return {
        ok: false,
        status: 400,
        text: async () => '{"error":{"code":"json_validate_failed","failed_generation":""}}',
      };
    }
    return {
      ok: true,
      json: async () => ({
        choices: [
          {
            message: {
              content: '```json\n{"questions":[{"questionText":"Q?","options":["A","B","C","D"],"correctOptionIndex":0,"explanation":"Ok"}]}\n```',
            },
          },
        ],
      }),
    };
  };

  const limiter = new TokenWindowLimiter(8000);
  const parsed = await requestGroqCompletion({
    apiKey: 'test-key',
    model: 'openai/gpt-oss-120b',
    systemPrompt: 'Output valid JSON object',
    userPrompt: 'Generate 1 question',
    maxTokens: 3550,
    fetchFn: mockFetch,
    limiter,
    parseFn: parseAndValidateQuestions,
  });

  assert.equal(seenBodies.length, 2);
  assert.equal(seenBodies[0].reasoning_effort, 'low');
  assert.equal(seenBodies[0].max_completion_tokens, 3550);
  assert.deepEqual(seenBodies[0].response_format, { type: 'json_object' });
  assert.equal(seenBodies[1].response_format, undefined);
  assert.equal(parsed.length, 1);
});
