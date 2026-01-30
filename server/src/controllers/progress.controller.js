import Progress from '../models/Progress.js';

export async function getProgress(req, res) {
  const rows = await Progress.find({ userId: req.user.id }).lean();
  res.json({ progress: rows });
}