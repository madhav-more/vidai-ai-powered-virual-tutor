import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ['student', 'teacher', 'admin'], default: 'student' },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    classLevel: { type: Number },
    school: { type: String },
    preferences: {
      voice: { type: String, default: 'eleven_monolingual_v1' },
      pace: { type: String, enum: ['slow', 'normal', 'fast'], default: 'normal' },
      language: { type: String, default: 'en' }
    }
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);