const banned = [
  /self\-harm/i,
  /violence/i,
  /explosive/i,
  /weapon/i,
  /hate\s*speech/i,
  /sexual\s*content/i
];

export function contentSafety(req, res, next) {
  try {
    const text = JSON.stringify(req.body || {});
    if (banned.some((re) => re.test(text))) {
      return res.status(400).json({ error: 'Content not allowed by safety policy.' });
    }
  } catch {}
  next();
}