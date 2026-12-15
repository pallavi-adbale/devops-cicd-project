const request = require('supertest');
const app = require('./index');

describe('Interactive DevOps Dashboard Tests', () => {
  it('GET /health should return 200 and Healthy JSON', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toEqual(200);
    expect(res.body.status).toEqual('Healthy');
  });

  it('GET / should render the interactive dashboard HTML', async () => {
    const res = await request(app).get('/');
    expect(res.statusCode).toEqual(200);
    expect(res.text).toContain('CI/CD Deployment Control Center');
  });
});
