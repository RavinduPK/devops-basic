const request = require('supertest');
const { createApp } = require('../src/app');

describe('API & UI Endpoints', () => {
  test('GET / serves the dashboard HTML UI', async () => {
    const app = createApp(null);
    const res = await request(app).get('/');

    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toMatch(/text\/html/);
    expect(res.text).toContain('DevOps CI/CD Dashboard');
  });

  test('GET /health returns 200 and status UP', async () => {
    const app = createApp(null);
    const res = await request(app).get('/health');

    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('UP');
    expect(typeof res.body.uptime).toBe('number');
    expect(res.body.timestamp).toBeDefined();
  });

  test('GET /api/visits increments and returns visit count from Redis', async () => {
    const mockRedis = { incr: jest.fn().mockResolvedValue(5) };
    const app = createApp(mockRedis);

    const res = await request(app).get('/api/visits');

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({
      message: 'DevOps CI/CD Project Working!',
      visits: 5
    });
    expect(mockRedis.incr).toHaveBeenCalledWith('visits');
  });

  test('GET /api/visits returns 500 when Redis fails', async () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const failingRedis = {
      incr: jest.fn().mockRejectedValue(new Error('Connection refused'))
    };
    const app = createApp(failingRedis);

    const res = await request(app).get('/api/visits');

    expect(res.statusCode).toBe(500);
    expect(res.body).toEqual({ error: 'Database connection error' });
    consoleSpy.mockRestore();
  });
});
