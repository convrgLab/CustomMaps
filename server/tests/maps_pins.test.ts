import request from 'supertest';
import { createServer } from '../src/index';

describe('maps & pins', () => {
  const app = createServer();
  const email = `mp${Date.now()}@example.com`;
  const password = 'Password123!';
  let cookie: string[] | undefined;
  let mapId: string;
  let pinId: string;

  it('bootstraps user session', async () => {
    await request(app).post('/v1/auth/register').send({ email, password });
    const login = await request(app).post('/v1/auth/login').send({ email, password });
    cookie = login.headers['set-cookie'];
    expect(cookie).toBeTruthy();
  });

  it('creates a map and lists it', async () => {
    const created = await request(app).post('/v1/maps').set('Cookie', cookie!).send({ title: 'Test Map', tags: ['test'] });
    expect(created.status).toBe(200);
    mapId = created.body.id;
    const list = await request(app).get('/v1/maps').set('Cookie', cookie!);
    expect(list.status).toBe(200);
    expect(list.body.data.find((m: any) => m.id === mapId)).toBeTruthy();
  });

  it('creates a pin, lists, updates, and deletes it', async () => {
    const created = await request(app)
      .post(`/v1/maps/${mapId}/pins`)
      .set('Cookie', cookie!)
      .send({ name: 'Test Pin', category: 'cafe', lat: 1, lng: 2 });
    expect(created.status).toBe(200);
    pinId = created.body.id;

    const list = await request(app).get(`/v1/maps/${mapId}/pins`).set('Cookie', cookie!);
    expect(list.status).toBe(200);
    expect(list.body.data.find((p: any) => p.id === pinId)).toBeTruthy();

    const updated = await request(app).patch(`/v1/pins/${pinId}`).set('Cookie', cookie!).send({ name: 'Renamed' });
    expect(updated.status).toBe(200);
    expect(updated.body.name).toBe('Renamed');

    const del = await request(app).delete(`/v1/pins/${pinId}`).set('Cookie', cookie!);
    expect(del.status).toBe(200);
    expect(del.body.ok).toBe(true);
  });
});


