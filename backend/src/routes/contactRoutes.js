import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { submitContactMessage } from '../controllers/contactController.js';
import { handleValidationErrors } from '../middleware/validate.js';
import { createContactValidator } from '../validators/contactValidators.js';

const router = Router();

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many contact requests. Please try again later.' },
});

router.post('/', contactLimiter, createContactValidator, handleValidationErrors, submitContactMessage);

export default router;
