import request from 'supertest';
import { createServer } from '../src/index';

describe('auth', () => {
  const app = createServer();
  const email = `user${Date.now()}@example.com`;
  const password = 'Password123!';

  it('registers a user', async () => {
    const res = await request(app).post('/v1/auth/register').send({ email, password });
    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(email);
    expect(res.body.accessToken).toBeTruthy();
  });

  it('logs in a user', async () => {
    const res = await request(app).post('/v1/auth/login').send({ email, password });
    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(email);
    expect(res.body.accessToken).toBeTruthy();
  });

  it('gets current user with cookie', async () => {
    const login = await request(app).post('/v1/auth/login').send({ email, password });
    const cookie = login.headers['set-cookie'];
    const me = await request(app).get('/v1/auth/me').set('Cookie', cookie);
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe(email);
  });
});


