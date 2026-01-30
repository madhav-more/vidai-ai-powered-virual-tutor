import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import User from '../models/User.js';

const signupSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(['student', 'teacher', 'admin']).optional(),
  classLevel: z.number().int().min(1).max(12).optional()
});

export async function signup(req, res) {
  try {
    const input = signupSchema.parse(req.body);
    const exists = await User.findOne({ email: input.email });
    if (exists) return res.status(400).json({ error: 'Email already in use' });
    const hash = await bcrypt.hash(input.password, 10);
    const user = await User.create({
      name: input.name,
      email: input.email,
      passwordHash: hash,
      role: input.role || 'student',
      classLevel: input.classLevel
    });
    const token = jwt.sign({ id: user._id, role: user.role, name: user.name }, process.env.JWT_SECRET || 'dev', { expiresIn: '7d' });
    res.json({ token, user: { id: user._id, name: user.name, role: user.role, classLevel: user.classLevel } });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
}

const loginSchema = z.object({ email: z.string().email(), password: z.string().min(6) });

export async function login(req, res) {
  try {
    const input = loginSchema.parse(req.body);
    const user = await User.findOne({ email: input.email });
    if (!user) return res.status(400).json({ error: 'Invalid credentials' });
    const ok = await bcrypt.compare(input.password, user.passwordHash);
    if (!ok) return res.status(400).json({ error: 'Invalid credentials' });
    const token = jwt.sign({ id: user._id, role: user.role, name: user.name }, process.env.JWT_SECRET || 'dev', { expiresIn: '7d' });
    res.json({ token, user: { id: user._id, name: user.name, role: user.role, classLevel: user.classLevel } });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
}