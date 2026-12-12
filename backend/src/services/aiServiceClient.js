const DEFAULT_AI_SERVICE_URL = 'http://127.0.0.1:8000';

// Calls the pure-Python FastAPI + LangChain microservice to generate subject+subtopic MCQs.
export async function generateQuestions({
  topicLabel,
  subtopicLabel = '',
  difficulty = 'medium',
  count = 5,
  excludeQuestions = [],
  serviceUrl = process.env.AI_SERVICE_URL || DEFAULT_AI_SERVICE_URL,
  fetchFn = fetch,
}) {
  const endpoint = `${serviceUrl.replace(/\/+$/, '')}/generate`;

  let response;
  try {
    response = await fetchFn(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        topicLabel,
        subtopicLabel,
        difficulty,
        count,
        excludeQuestions,
      }),
    });
  } catch (err) {
    throw new Error(
      `Python AI service unreachable at ${endpoint} (${err.message}). Start it with: uvicorn AI_Integration.app:app --port 8000`
    );
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.detail || data.message || `AI service error (${response.status})`);
  }

  if (!Array.isArray(data.questions) || data.questions.length === 0) {
    throw new Error('AI service returned no questions');
  }

  return { questions: data.questions, model: data.model || 'openai/gpt-oss-120b' };
}
