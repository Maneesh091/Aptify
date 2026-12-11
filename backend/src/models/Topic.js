import mongoose from 'mongoose';

// Represents either a General Aptitude category or a Course-Specific subject.
const topicSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    section: { type: String, enum: ['general', 'course', 'unified'], default: 'unified' },
    description: { type: String, default: '', trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Topic', topicSchema);

