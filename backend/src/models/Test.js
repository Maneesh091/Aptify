import mongoose from 'mongoose';

// Defines a timed exam template under a core subject and subtopic.
const testSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    section: { type: String, enum: ['general', 'course', 'unified'], default: 'unified' },
    topic: { type: mongoose.Schema.Types.ObjectId, ref: 'Topic', default: null },
    topicKey: { type: String, required: true, lowercase: true, trim: true },
    topicLabel: { type: String, required: true, trim: true },
    subtopicKey: { type: String, default: '', lowercase: true, trim: true },
    subtopicLabel: { type: String, default: '', trim: true },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
    description: { type: String, default: '', trim: true },
    durationMinutes: { type: Number, required: true, min: 1, max: 180 },
    questionCount: { type: Number, required: true, min: 1, max: 25 },
    isPublished: { type: Boolean, default: true },
    publishedByAdmin: { type: Boolean, default: false },
    publishedAt: { type: Date, default: null },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

export default mongoose.model('Test', testSchema);

