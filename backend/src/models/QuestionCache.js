import mongoose from 'mongoose';

// Caches Groq-generated MCQs by section, normalized topicKey, and difficulty.
const questionCacheSchema = new mongoose.Schema(
  {
    section: { type: String, enum: ['general', 'course', 'unified'], default: 'unified' },
    topicKey: { type: String, required: true, lowercase: true, trim: true },
    topicLabel: { type: String, required: true, trim: true },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
    questionText: { type: String, required: true, trim: true },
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

questionCacheSchema.index({ topicKey: 1, difficulty: 1 });

export default mongoose.model('QuestionCache', questionCacheSchema);

