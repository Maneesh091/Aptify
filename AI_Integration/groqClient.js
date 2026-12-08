const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';
export const DEFAULT_GROQ_MODEL = 'openai/gpt-oss-120b';
export const MAX_TOKENS_PER_SEC = 8000;
export const MAX_RETRIES = 1;

// Conservative 4-chars-per-token estimate to prevent breaching 8000 TPS.
export function estimateTokens(text = '') {
  return Math.ceil(String(text).length / 4);
}

// Sliding 1-second token window limiter shared across concurrent exam requests.
export class TokenWindowLimiter {
  constructor(limitPerSec = MAX_TOKENS_PER_SEC, nowFn = () => Date.now()) {
    this.limitPerSec = limitPerSec;
    this.nowFn = nowFn;
    this.entries = [];
  }

  async acquire(tokensNeeded) {
    const budget = Math.min(tokensNeeded, this.limitPerSec);

    while (true) {
      const now = this.nowFn();
      this.entries = this.entries.filter((entry) => now - entry.ts < 1000);
      const used = this.entries.reduce((sum, entry) => sum + entry.tokens, 0);

      if (used + budget <= this.limitPerSec) {
        this.entries.push({ ts: now, tokens: budget });
        return;
      }

      const oldestTs = this.entries[0]?.ts ?? now;
      const waitMs = Math.max(25, 1000 - (now - oldestTs) + 15);
      await new Promise((resolve) => setTimeout(resolve, waitMs));
    }
  }
}

export const sharedTokenLimiter = new TokenWindowLimiter(MAX_TOKENS_PER_SEC);

// Calls Groq Chat Completions with 8000 TPS throttling and at most 1 retry.
export async function requestGroqCompletion({
  apiKey,
  model = DEFAULT_GROQ_MODEL,
  systemPrompt,
  userPrompt,
  maxTokens = 3500,
  fetchFn = fetch,
  limiter = sharedTokenLimiter,
  parseFn = (text) => text,
}) {
  if (!apiKey) {
    throw new Error('GROQ_API_KEY is missing in environment configuration');
  }

  const promptTokens = estimateTokens(systemPrompt) + estimateTokens(userPrompt);
  const safeMaxTokens = Math.min(maxTokens, MAX_TOKENS_PER_SEC - promptTokens - 300);
  const estimatedRequestTokens = promptTokens + safeMaxTokens;
  let useJsonMode = true;
  let lastError;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
    try {
      await limiter.acquire(estimatedRequestTokens);

      const payload = {
        model,
        temperature: 0.4,
        max_completion_tokens: safeMaxTokens,
        ...(model.includes('gpt-oss') ? { reasoning_effort: 'low' } : {}),
        ...(useJsonMode ? { response_format: { type: 'json_object' } } : {}),
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      };

      const response = await fetchFn(GROQ_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errBody = await response.text();
        if (response.status === 400 && errBody.includes('json_validate_failed')) {
          useJsonMode = false;
        }
        throw new Error(`Groq API error (${response.status}): ${errBody.slice(0, 220)}`);
      }

      const data = await response.json();
      const content = data?.choices?.[0]?.message?.content;
      return parseFn(content);
    } catch (error) {
      lastError = error;
      if (attempt >= MAX_RETRIES) break;
    }
  }

  throw lastError;
}
