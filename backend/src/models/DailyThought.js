import mongoose from 'mongoose';

// Stores one unique Thought of the Day per calendar date (YYYY-MM-DD).
const dailyThoughtSchema = new mongoose.Schema(
  {
    dateKey: { type: String, required: true, unique: true, trim: true },
    thought: { type: String, required: true, trim: true },
    author: { type: String, default: 'Daily Reflection', trim: true },
  },
  { timestamps: true }
);

export default mongoose.model('DailyThought', dailyThoughtSchema);
