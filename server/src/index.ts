import 'dotenv/config';
import { createApp } from './app.js';
import { ensureAdminUser } from './auth/auth.js';
import { createDatabase } from './db/database.js';

const PORT = Number(process.env.PORT) || 3001;

async function start() {
  const db = await createDatabase();
  const { app, repo } = createApp(db);

  await repo.seedIfEmpty();
  await ensureAdminUser(db);

  app.listen(PORT, () => {
    console.log(`[API] Edmar Araújo Portfolio Server running on http://localhost:${PORT} (DB: ${db.dialect})`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
