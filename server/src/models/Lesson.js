import mongoose from 'mongoose';

const lessonSchema = new mongoose.Schema(
  {
    subject: { type: String, required: true },
    classLevel: { type: Number, required: true },
    chapter: { type: String, required: true },
    content: {
      title: String,
      text: String,
      keyPoints: [String],
      visuals: [String],
      examples: [String]
    },
    alignment: { framework: { type: String, default: 'NEP/NCERT' } }
  },
  { timestamps: true }
);

lessonSchema.index({ subject: 1, classLevel: 1, chapter: 1 }, { unique: true });

export default mongoose.model('Lesson', lessonSchema);