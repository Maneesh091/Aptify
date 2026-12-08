// Strips answer keys before sending active test questions to students.
export function sanitizeQuestionsForStudent(assignedQuestions = []) {
  return assignedQuestions.map((q) => ({
    _id: q._id,
    questionText: q.questionText,
    options: q.options,
  }));
}

// Checks whether the server-authoritative test timer has elapsed.
export function isAttemptExpired(expiresAt, nowMs = Date.now(), graceMs = 2000) {
  if (!expiresAt) return false;
  return nowMs >= new Date(expiresAt).getTime() + graceMs;
}

// Grades student answers deterministically against their assigned question snapshot.
export function gradeAttempt({ assignedQuestions = [], answers = [], startedAt, submittedAt = new Date(), reason = 'manual' }) {
  const answerMap = new Map(
    answers.map((a) => [String(a.questionId), Number(a.selectedOptionIndex)])
  );

  let score = 0;
  const breakdown = assignedQuestions.map((q) => {
    const selectedOptionIndex = answerMap.has(String(q._id)) ? answerMap.get(String(q._id)) : null;
    const isCorrect = selectedOptionIndex === q.correctOptionIndex;
    if (isCorrect) score += 1;

    return {
      questionId: q._id,
      questionText: q.questionText,
      options: q.options,
      selectedOptionIndex,
      correctOptionIndex: q.correctOptionIndex,
      isCorrect,
      explanation: q.explanation || '',
    };
  });

  const totalQuestions = assignedQuestions.length;
  const percentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
  const startMs = startedAt ? new Date(startedAt).getTime() : submittedAt.getTime();
  const timeTakenSeconds = Math.max(0, Math.round((submittedAt.getTime() - startMs) / 1000));

  return {
    score,
    totalQuestions,
    percentage,
    timeTakenSeconds,
    submissionReason: reason,
    breakdown,
  };
}

