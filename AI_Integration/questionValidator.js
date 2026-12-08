// Extracts JSON safely even if the model wraps output in markdown fences.
export function extractJsonPayload(rawText) {
  if (typeof rawText !== 'string' || !rawText.trim()) {
    throw new Error('Empty response from Groq API');
  }

  const cleaned = rawText
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (!match) throw new Error('Groq response did not contain valid JSON');
    return JSON.parse(match[0]);
  }
}

// Validates and normalizes LLM-generated MCQs before caching or grading.
export function parseAndValidateQuestions(rawText) {
  const payload = extractJsonPayload(rawText);
  const list = Array.isArray(payload) ? payload : payload?.questions;

  if (!Array.isArray(list) || list.length === 0) {
    throw new Error('Groq payload contained no questions');
  }

  return list.map((item, idx) => {
    const questionText = String(item?.questionText || '').trim();
    const options = Array.isArray(item?.options)
      ? item.options.map((opt) => String(opt || '').trim()).filter(Boolean)
      : [];
    const correctOptionIndex = Number(item?.correctOptionIndex);
    const explanation = String(item?.explanation || 'Correct option based on concept.').trim();

    if (
      !questionText ||
      options.length !== 4 ||
      !Number.isInteger(correctOptionIndex) ||
      correctOptionIndex < 0 ||
      correctOptionIndex > 3
    ) {
      throw new Error(`Invalid MCQ format at index ${idx}`);
    }

    return { questionText, options, correctOptionIndex, explanation };
  });
}

