const { createClient } = require('redis');
const { createApp } = require('./app');

// 12-Factor App: Read config from environment variables
const PORT = process.env.PORT || 3000;
const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

async function start() {
  const redisClient = createClient({ url: REDIS_URL });
  redisClient.on('error', (err) => console.error('Redis Error:', err));
  await redisClient.connect();

  const app = createApp(redisClient);
  const server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });

  // Graceful shutdown when Docker / Kubernetes sends SIGTERM
  const shutdown = async () => {
    console.log('Shutting down gracefully...');
    server.close(async () => {
      await redisClient.quit();
      process.exit(0);
    });
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
