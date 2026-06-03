import http from 'node:http';

import dotenv from 'dotenv';

import app from './app.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { seedDemoUsers } from './config/seedUsers.js';

dotenv.config();

const port = Number.parseInt(process.env.PORT ?? '5000', 10);

async function start() {
  await connectDatabase();
  await seedDemoUsers();

  const server = http.createServer(app);

  server.listen(port, () => {
    console.log(`Backend listening on http://localhost:${port}`);
  });

  const shutdown = () => {
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});