import mongoose from 'mongoose';

// Caches generated MCQs by subject, subtopic, difficulty, and unique normalized stem.
const questionCacheSchema = new mongoose.Schema(
  {
    section: { type: String, enum: ['general', 'course', 'unified'], default: 'unified' },
    topicKey: { type: String, required: true, lowercase: true, trim: true },
    topicLabel: { type: String, required: true, trim: true },
    subtopicKey: { type: String, default: '', lowercase: true, trim: true },
    subtopicLabel: { type: String, default: '', trim: true },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
    questionText: { type: String, required: true, trim: true },
    questionKey: { type: String, lowercase: true, trim: true },
    options: {
      type: [String],
      validate: [(arr) => arr.length === 4, 'Exactly 4 options are required'],
    },
    correctOptionIndex: { type: Number, required: true, min: 0, max: 3 },
    explanation: { type: String, default: '' },
    model: { type: String, default: 'openai/gpt-oss-120b' },
  },
  { timestamps: true }
);

questionCacheSchema.index({ topicKey: 1, subtopicKey: 1, difficulty: 1 });
questionCacheSchema.index(
  { topicKey: 1, subtopicKey: 1, questionKey: 1 },
  {
    unique: true,
    partialFilterExpression: { questionKey: { $type: 'string', $gt: '' } },
  }
);

export default mongoose.model('QuestionCache', questionCacheSchema);

