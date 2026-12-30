import jwt from 'jsonwebtoken';
import { env, getJwtSecret } from '../config/env.js';

export function signAccessToken(payload) {
  return jwt.sign(payload, getJwtSecret(), {
    expiresIn: env.jwtExpiresIn,
    issuer: 'tripora-api',
  });
}

export function verifyAccessToken(token) {
  return jwt.verify(token, getJwtSecret(), {
    issuer: 'tripora-api',
  });
}
