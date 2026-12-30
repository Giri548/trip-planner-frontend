import { Router } from 'express';
import { param } from 'express-validator';
import { deleteFavorite, listFavorites, saveFavorite } from '../controllers/favoriteController.js';
import { authenticate } from '../middleware/auth.js';
import { handleValidationErrors } from '../middleware/validate.js';

const router = Router();
const destinationParam = [
  param('destinationId').isInt({ min: 1 }).withMessage('destinationId must be a positive integer.'),
];

router.use(authenticate);
router.get('/', listFavorites);
router.post('/:destinationId', destinationParam, handleValidationErrors, saveFavorite);
router.delete('/:destinationId', destinationParam, handleValidationErrors, deleteFavorite);

export default router;
