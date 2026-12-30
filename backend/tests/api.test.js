import assert from 'node:assert/strict';
import test from 'node:test';
import request from 'supertest';
import app from '../src/app.js';
import { signAccessToken } from '../src/utils/jwt.js';

process.env.JWT_SECRET = 'tripora-api-test-secret-key-minimum-32!!';

test('GET /api/docs.json serves OpenAPI 3 specification', async () => {
  const res = await request(app).get('/api/docs.json');
  assert.equal(res.status, 200);
  assert.equal(res.body.openapi, '3.0.3');
  assert.ok(res.body.paths['/auth/login']);
  assert.ok(res.body.paths['/destinations']);
  assert.ok(res.body.paths['/trips']);
});

test('unknown route returns structured 404 JSON', async () => {
  const res = await request(app).get('/api/non-existent-endpoint');
  assert.equal(res.status, 404);
  assert.equal(res.body.success, false);
  assert.match(res.body.message, /Route not found/);
});

test('protected endpoints reject unauthenticated requests with 401', async () => {
  const endpoints = [
    ['get', '/api/auth/me'],
    ['get', '/api/trips'],
    ['get', '/api/favorites'],
    ['get', '/api/bookings'],
    ['get', '/api/admin/stats'],
  ];

  for (const [method, path] of endpoints) {
    const res = await request(app)[method](path);
    assert.equal(res.status, 401, `${method.toUpperCase()} ${path} should return 401`);
    assert.equal(res.body.success, false);
  }
});

test('admin routes reject regular USER tokens with 403', async () => {
  const userToken = signAccessToken({ sub: 2, email: 'user@tripora.com', role: 'USER' });

  const statsRes = await request(app)
    .get('/api/admin/stats')
    .set('Authorization', `Bearer ${userToken}`);
  assert.equal(statsRes.status, 403);

  const createDestRes = await request(app)
    .post('/api/destinations')
    .set('Authorization', `Bearer ${userToken}`)
    .send({
      name: 'Test',
      country: 'India',
      region: 'South',
      category: 'Beach',
      pricePerDay: 5000,
      description: 'Test destination',
    });
  assert.equal(createDestRes.status, 403);
});

test('validation rejects malformed register, login, and contact payloads with 400', async () => {
  const registerRes = await request(app)
    .post('/api/auth/register')
    .send({ name: 'A', email: 'not-an-email', password: '123' });
  assert.equal(registerRes.status, 400);
  assert.equal(registerRes.body.success, false);
  assert.ok(Array.isArray(registerRes.body.errors));

  const loginRes = await request(app)
    .post('/api/auth/login')
    .send({ email: 'bad', password: '' });
  assert.equal(loginRes.status, 400);

  const contactRes = await request(app)
    .post('/api/contact')
    .send({ name: '', email: 'invalid', subject: '', message: 'short' });
  assert.equal(contactRes.status, 400);
});

test('CORS blocks untrusted origin with 403', async () => {
  const res = await request(app)
    .get('/api/docs.json')
    .set('Origin', 'https://untrusted.example.com');
  assert.equal(res.status, 403);
  assert.equal(res.body.success, false);
});
