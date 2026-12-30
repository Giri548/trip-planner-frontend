import { createContactMessage } from '../models/contactModel.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const submitContactMessage = asyncHandler(async (req, res) => {
  const saved = await createContactMessage({
    name: req.body.name,
    email: req.body.email,
    subject: req.body.subject,
    message: req.body.message,
  });
  res.status(201).json({
    success: true,
    message: 'Thank you for reaching out! Our team will respond shortly.',
    data: saved,
  });
});
