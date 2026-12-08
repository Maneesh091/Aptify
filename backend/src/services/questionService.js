import QuestionCache from '../models/QuestionCache.js';
import { normalizeTopicKey, resolveQuestionsWithCache } from './questionCacheHelper.js';

export { normalizeTopicKey };

// Queries MongoDB QuestionCache first and generates missing questions via Groq.
export async function getQuestionsForExam(options) {
  return resolveQuestionsWithCache({
    ...options,
    cacheModel: options.cacheModel || QuestionCache,
  });
}
