import request from 'supertest';
import { createServer } from '../src/index';

describe('health', () => {
  it('returns ok', async () => {
    const app = createServer();
    const res = await request(app).get('/v1/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
  });
});


