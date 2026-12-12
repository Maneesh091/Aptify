import mongoose from 'mongoose';

// Represents a core subject and its curated subtopics.
const topicSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    section: { type: String, enum: ['general', 'course', 'unified'], default: 'unified' },
    description: { type: String, default: '', trim: true },
    subtopics: { type: [String], default: [] },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Topic', topicSchema);

