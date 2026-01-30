import mongoose from 'mongoose';

const quizSchema = new mongoose.Schema(
  {
    subject: { type: String, required: true },
    classLevel: { type: Number, required: true },
    chapter: { type: String, required: true },
    questions: [
      {
        q: String,
        options: [String],
        answer: Number,
        explanation: String
      }
    ]
  },
  { timestamps: true }
);

quizSchema.index({ subject: 1, classLevel: 1, chapter: 1 }, { unique: true });

export default mongoose.model('Quiz', quizSchema);