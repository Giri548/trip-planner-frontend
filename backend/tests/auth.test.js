import assert from 'node:assert/strict';
import test from 'node:test';
import { authenticate, requireAdmin } from '../src/middleware/auth.js';
import { createAuthService } from '../src/services/authService.js';
import { signAccessToken } from '../src/utils/jwt.js';
import { hashPassword } from '../src/utils/password.js';

process.env.JWT_SECRET = 'tripora-auth-test-secret-key-minimum-32!!';

function createMockUserRepo(initialUsers = []) {
  const users = [...initialUsers];
  let nextId = users.length + 1;
  return {
    sanitizeUser(user) {
      if (!user) return null;
      const { password_hash: _ph, ...safe } = user;
      return safe;
    },
    async findByEmail(email) {
      return users.find((u) => u.email === email) || null;
    },
    async findById(id) {
      return users.find((u) => u.id === Number(id)) || null;
    },
    async findPasswordHashById(id) {
      return users.find((u) => u.id === Number(id))?.password_hash || null;
    },
    async createUserWithProfile({ name, email, passwordHash }) {
      const id = nextId++;
      users.push({
        id,
        name,
        email,
        password_hash: passwordHash,
        role: 'USER',
        status: 'Active',
        phone: '',
        location: '',
      });
      return id;
    },
    async updateProfile(id, data) {
      const user = users.find((u) => u.id === Number(id));
      if (!user) return null;
      Object.assign(user, data);
      return user;
    },
    async updatePasswordHash(id, passwordHash) {
      const user = users.find((u) => u.id === Number(id));
      if (user) user.password_hash = passwordHash;
      return true;
    },
  };
}

test('register forces USER role even if caller passes ADMIN and returns no password_hash', async () => {
  const service = createAuthService(createMockUserRepo());
  const result = await service.register({
    name: 'Meera',
    email: 'meera@tripora.com',
    password: 'StrongPassword123',
    role: 'ADMIN',
  });
  assert.equal(result.user.role, 'USER');
  assert.equal('password_hash' in result.user, false);
  assert.ok(result.token);
});

test('register rejects duplicate email with 409', async () => {
  const repo = createMockUserRepo();
  const service = createAuthService(repo);
  await service.register({
    name: 'Meera',
    email: 'meera@tripora.com',
    password: 'StrongPassword123',
  });
  await assert.rejects(
    () => service.register({ name: 'Meera 2', email: 'meera@tripora.com', password: 'StrongPassword123' }),
    (err) => err.statusCode === 409
  );
});

test('login blocks invalid credentials and inactive accounts', async () => {
  const passwordHash = await hashPassword('CorrectPass123');
  const repo = createMockUserRepo([
    { id: 1, name: 'Active', email: 'active@tripora.com', password_hash: passwordHash, role: 'USER', status: 'Active' },
    { id: 2, name: 'Inactive', email: 'inactive@tripora.com', password_hash: passwordHash, role: 'USER', status: 'Inactive' },
  ]);
  const service = createAuthService(repo);

  const ok = await service.login({ email: 'active@tripora.com', password: 'CorrectPass123' });
  assert.equal(ok.user.email, 'active@tripora.com');
  assert.equal('password_hash' in ok.user, false);
  assert.ok(ok.token);

  await assert.rejects(
    () => service.login({ email: 'active@tripora.com', password: 'WrongPassword' }),
    (err) => err.statusCode === 401
  );

  await assert.rejects(
    () => service.login({ email: 'inactive@tripora.com', password: 'CorrectPass123' }),
    (err) => err.statusCode === 403
  );
});

test('changePassword validates current password before updating hash', async () => {
  const passwordHash = await hashPassword('OldPass1234');
  const repo = createMockUserRepo([
    { id: 1, name: 'Tester', email: 'tester@tripora.com', password_hash: passwordHash, role: 'USER', status: 'Active' },
  ]);
  const service = createAuthService(repo);

  await assert.rejects(
    () => service.changePassword(1, { currentPassword: 'Wrong', newPassword: 'NewPassword123' }),
    (err) => err.statusCode === 400
  );

  await service.changePassword(1, { currentPassword: 'OldPass1234', newPassword: 'NewPassword123' });
  const login = await service.login({ email: 'tester@tripora.com', password: 'NewPassword123' });
  assert.equal(login.user.id, 1);
});

test('authenticate and requireAdmin enforce 401/403 correctly', () => {
  let captured = null;
  authenticate({ headers: {} }, {}, (err) => { captured = err; });
  assert.equal(captured.statusCode, 401);

  const userToken = signAccessToken({ sub: 5, email: 'u@tripora.com', role: 'USER' });
  const req = { headers: { authorization: `Bearer ${userToken}` } };
  authenticate(req, {}, (err) => { captured = err; });
  assert.equal(captured, undefined);
  assert.equal(req.user.id, 5);
  assert.equal(req.user.role, 'USER');

  requireAdmin(req, {}, (err) => { captured = err; });
  assert.equal(captured.statusCode, 403);

  req.user.role = 'ADMIN';
  requireAdmin(req, {}, (err) => { captured = err; });
  assert.equal(captured, undefined);
});
