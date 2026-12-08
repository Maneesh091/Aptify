import mongoose from 'mongoose';

const assignedQuestionSchema = new mongoose.Schema(
  {
    questionText: { type: String, required: true },
    options: { type: [String], required: true },
    correctOptionIndex: { type: Number, required: true },
    explanation: { type: String, default: '' },
  },
  { _id: true }
);

const answerSchema = new mongoose.Schema(
  {
    questionId: { type: mongoose.Schema.Types.ObjectId, required: true },
    selectedOptionIndex: { type: Number, required: true, min: 0, max: 3 },
  },
  { _id: false }
);

// Tracks enrollment, active timer, shuffled questions, and final graded result.
const attemptSchema = new mongoose.Schema(
  {
    test: { type: mongoose.Schema.Types.ObjectId, ref: 'Test', required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['enrolled', 'in_progress', 'submitted'], default: 'enrolled' },
    enrolledAt: { type: Date, default: Date.now },
    startedAt: { type: Date, default: null },
    expiresAt: { type: Date, default: null },
    submittedAt: { type: Date, default: null },
    assignedQuestions: { type: [assignedQuestionSchema], default: [] },
    questionSource: { type: String, enum: ['cache', 'groq', 'mixed'], default: 'cache' },
    answers: { type: [answerSchema], default: [] },
    score: { type: Number, default: 0 },
    totalQuestions: { type: Number, default: 0 },
    percentage: { type: Number, default: 0 },
    timeTakenSeconds: { type: Number, default: 0 },
    submissionReason: { type: String, enum: ['manual', 'timer_expired', null], default: null },
  },
  { timestamps: true }
);

// Enforces a single attempt per student for each test.
attemptSchema.index({ test: 1, student: 1 }, { unique: true });

export default mongoose.model('Attempt', attemptSchema);

