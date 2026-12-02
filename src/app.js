const path = require('path');
const express = require('express');

function createApp(redisClient) {
  const app = express();
  app.use(express.json());
  app.use(express.static(path.join(__dirname, '../public')));

  // Health check endpoint (Docker, Load Balancer & Kubernetes checks)
  app.get('/health', (req, res) => {
    res.status(200).json({
      status: 'UP',
      uptime: process.uptime(),
      timestamp: new Date().toISOString()
    });
  });

  // Main API endpoint (increments visit counter in Redis)
  app.get('/api/visits', async (req, res) => {
    try {
      const visits = redisClient ? await redisClient.incr('visits') : 1;
      res.json({
        message: 'DevOps CI/CD Project Working!',
        visits: Number(visits)
      });
    } catch (err) {
      console.error('Redis error:', err);
      res.status(500).json({ error: 'Database connection error' });
    }
  });

  return app;
}

module.exports = { createApp };
