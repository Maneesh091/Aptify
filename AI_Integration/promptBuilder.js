// Builds clear JSON-mode prompts tailored to General Aptitude or Course exams.
export function buildQuestionPrompt({ section, topicLabel, difficulty = 'medium', count = 5 }) {
  const scope =
    section === 'general'
      ? `General Aptitude focusing on "${topicLabel}" (covering quantitative analysis, mathematics, logical reasoning, or verbal aptitude as relevant)`
      : `the Course-Specific subject "${topicLabel}"`;

  const systemPrompt = [
    'You are an expert exam question generator.',
    'Output ONLY a single valid JSON object (no markdown fences, no extra prose) matching this exact schema:',
    '{"questions":[{"questionText":"string","options":["opt1","opt2","opt3","opt4"],"correctOptionIndex":0,"explanation":"string"}]}',
    'Rules: options must have exactly 4 distinct non-empty strings; correctOptionIndex must be an integer 0, 1, 2, or 3; explanation must be concise (under 25 words).',
  ].join(' ');

  const userPrompt =
    `Generate ${count} original ${difficulty}-difficulty multiple-choice questions for ${scope}. ` +
    `Return the JSON object with exactly ${count} items in the "questions" array.`;

  return { systemPrompt, userPrompt };
}
