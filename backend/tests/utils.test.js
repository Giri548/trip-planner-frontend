import assert from 'node:assert/strict';
import test from 'node:test';
import { getJwtSecret } from '../src/config/env.js';
import { AppError } from '../src/utils/AppError.js';
import { signAccessToken, verifyAccessToken } from '../src/utils/jwt.js';
import { buildPaginationMeta, parsePagination } from '../src/utils/pagination.js';
import { comparePassword, hashPassword } from '../src/utils/password.js';
import { parseJsonArray, toSlug } from '../src/utils/slug.js';

test('getJwtSecret fails when missing or shorter than 32 chars', () => {
  const original = process.env.JWT_SECRET;
  try {
    delete process.env.JWT_SECRET;
    assert.throws(() => getJwtSecret(), /at least 32 characters/);

    process.env.JWT_SECRET = 'too-short';
    assert.throws(() => getJwtSecret(), /at least 32 characters/);

    process.env.JWT_SECRET = 'a'.repeat(40);
    assert.equal(getJwtSecret().length, 40);
  } finally {
    if (original === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = original;
  }
});

test('parsePagination clamps values and computes offset', () => {
  assert.deepEqual(parsePagination({}), { page: 1, limit: 12, offset: 0 });
  assert.deepEqual(parsePagination({ page: '3', limit: '250' }), { page: 3, limit: 100, offset: 200 });
  assert.deepEqual(parsePagination({ page: '-2', limit: '0' }), { page: 1, limit: 12, offset: 0 });
  assert.deepEqual(buildPaginationMeta(25, 2, 10), { total: 25, page: 2, limit: 10, totalPages: 3 });
});

test('password hashing and comparison use salted bcrypt hashes', async () => {
  const hash = await hashPassword('TripPass@2026');
  assert.notEqual(hash, 'TripPass@2026');
  assert.equal(await comparePassword('TripPass@2026', hash), true);
  assert.equal(await comparePassword('WrongPass@2026', hash), false);
});

test('JWT sign and verify round-trips user claims', () => {
  const original = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'tripora-test-secret-key-minimum-32-chars!!';
  try {
    const token = signAccessToken({ sub: 7, email: 'user@tripora.com', role: 'USER' });
    const decoded = verifyAccessToken(token);
    assert.equal(decoded.sub, 7);
    assert.equal(decoded.email, 'user@tripora.com');
    assert.equal(decoded.role, 'USER');
    assert.equal(decoded.iss, 'tripora-api');
  } finally {
    if (original === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = original;
  }
});

test('slug and JSON array helpers normalize inputs safely', () => {
  assert.equal(toSlug('  Goa, India & Beaches! '), 'goa-india-beaches');
  assert.deepEqual(parseJsonArray('["Beach","Culture"]'), ['Beach', 'Culture']);
  assert.deepEqual(parseJsonArray('not-json'), []);
  assert.deepEqual(parseJsonArray(['Solo']), ['Solo']);
});

test('AppError marks operational errors with statusCode and details', () => {
  const err = new AppError('Validation failed', 400, [{ field: 'email' }]);
  assert.equal(err.statusCode, 400);
  assert.equal(err.isOperational, true);
  assert.deepEqual(err.details, [{ field: 'email' }]);
});
