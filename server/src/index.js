import 'dotenv/config';
import connectDB from './lib/db.js';
import app from './server-app.js';

const PORT = process.env.PORT || 5000;

async function start() {
  await connectDB();
  app.listen(PORT, () => console.log(`API listening on http://localhost:${PORT}`));
}

start().catch((err) => {
  console.error('Fatal startup error', err);
  process.exit(1);
});
