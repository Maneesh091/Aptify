import { buildQuestionPrompt } from './promptBuilder.js';
import { parseAndValidateQuestions } from './questionValidator.js';
import { DEFAULT_GROQ_MODEL, requestGroqCompletion } from './groqClient.js';

const MAX_QUESTIONS_PER_BATCH = 5;

// Generates validated MCQs via Groq in small batches that stay within 8000 TPS.
export async function generateQuestions({
  section,
  topicLabel,
  difficulty = 'medium',
  count = 5,
  apiKey = process.env.GROQ_API_KEY,
  model = process.env.GROQ_MODEL || DEFAULT_GROQ_MODEL,
  fetchFn = fetch,
  limiter,
}) {
  const totalNeeded = Math.max(1, Math.min(Number(count) || 5, 25));
  const collected = [];

  while (collected.length < totalNeeded) {
    const batchCount = Math.min(MAX_QUESTIONS_PER_BATCH, totalNeeded - collected.length);
    const { systemPrompt, userPrompt } = buildQuestionPrompt({
      section,
      topicLabel,
      difficulty,
      count: batchCount,
    });

    // Allocate enough completion headroom for low-effort reasoning + full JSON.
    const maxTokens = Math.min(4000, batchCount * 550 + 800);
    const batchQuestions = await requestGroqCompletion({
      apiKey,
      model,
      systemPrompt,
      userPrompt,
      maxTokens,
      fetchFn,
      limiter,
      parseFn: parseAndValidateQuestions,
    });

    collected.push(...batchQuestions.slice(0, batchCount));
  }

  return { questions: collected, model };
}
