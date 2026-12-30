import assert from 'node:assert/strict';
import test from 'node:test';
import { ApiError, buildQueryString, createApiClient } from '../src/services/api.js';

test('buildQueryString omits empty values and "All" filters', () => {
  assert.equal(buildQueryString({}), '');
  assert.equal(
    buildQueryString({ search: 'Goa', region: 'All', category: 'Beach', maxPrice: 8000, empty: '' }),
    '?search=Goa&category=Beach&maxPrice=8000'
  );
});

test('createApiClient attaches bearer token and serializes JSON body', async () => {
  const calls = [];
  const client = createApiClient({
    baseUrl: 'http://example.test/api',
    getToken: () => 'jwt-sample-token',
    fetchImpl: async (url, init) => {
      calls.push({ url, init });
      return new Response(JSON.stringify({ success: true, data: { id: 1 } }), {
        status: 201,
        headers: { 'Content-Type': 'application/json' },
      });
    },
  });

  const res = await client.trips.create({ title: 'Goa Escape', destination: 'Goa' });
  assert.equal(res.data.id, 1);
  assert.equal(calls[0].url, 'http://example.test/api/trips');
  assert.equal(calls[0].init.method, 'POST');
  assert.equal(calls[0].init.headers.Authorization, 'Bearer jwt-sample-token');
  assert.equal(calls[0].init.headers['Content-Type'], 'application/json');
});

test('createApiClient normalizes HTTP error responses into ApiError', async () => {
  const client = createApiClient({
    baseUrl: 'http://example.test/api',
    getToken: () => null,
    fetchImpl: async () =>
      new Response(
        JSON.stringify({
          success: false,
          message: 'Validation failed.',
          errors: [{ field: 'email', message: 'Invalid email.' }],
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      ),
  });

  await assert.rejects(
    () => client.auth.login({ email: 'bad', password: '' }),
    (err) =>
      err instanceof ApiError &&
      err.status === 400 &&
      err.message === 'Validation failed.' &&
      err.errors[0].field === 'email'
  );
});

test('createApiClient wraps network failures with status 0 ApiError', async () => {
  const client = createApiClient({
    baseUrl: 'http://offline.test/api',
    getToken: () => null,
    fetchImpl: async () => {
      throw new TypeError('Failed to fetch');
    },
  });

  await assert.rejects(
    () => client.health(),
    (err) => err instanceof ApiError && err.status === 0
  );
});

test('destinations.list and bookings.cancel call expected endpoints and methods', async () => {
  const seen = [];
  const client = createApiClient({
    baseUrl: 'http://example.test/api',
    getToken: () => 'tok',
    fetchImpl: async (url, init) => {
      seen.push({ url, method: init.method });
      return new Response(JSON.stringify({ success: true, data: [] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    },
  });

  await client.destinations.list({ search: 'Jaipur', region: 'North' });
  await client.bookings.cancel(42);
  assert.deepEqual(seen, [
    { url: 'http://example.test/api/destinations?search=Jaipur&region=North', method: 'GET' },
    { url: 'http://example.test/api/bookings/42/cancel', method: 'PATCH' },
  ]);
});
