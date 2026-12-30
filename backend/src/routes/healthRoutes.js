import { Router } from 'express';
import { checkDatabaseHealth } from '../config/db.js';

const router = Router();

router.get('/', async (_req, res) => {
  let database = 'unavailable';
  try {
    database = (await checkDatabaseHealth()) ? 'connected' : 'unavailable';
  } catch {
    database = 'unavailable';
  }
  res.status(200).json({
    success: true,
    status: 'UP',
    service: 'tripora-backend',
    database,
    timestamp: new Date().toISOString(),
  });
});

export default router;
