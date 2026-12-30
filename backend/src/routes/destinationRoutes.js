import { Router } from 'express';
import {
  createDestination,
  deleteDestination,
  getDestination,
  listDestinations,
  updateDestination,
} from '../controllers/destinationController.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { handleValidationErrors } from '../middleware/validate.js';
import {
  createDestinationValidator,
  destinationIdParam,
  listDestinationsValidator,
  updateDestinationValidator,
} from '../validators/destinationValidators.js';

const router = Router();

router.get('/', listDestinationsValidator, handleValidationErrors, listDestinations);
router.get('/:id', destinationIdParam, handleValidationErrors, getDestination);
router.post('/', authenticate, requireAdmin, createDestinationValidator, handleValidationErrors, createDestination);
router.put('/:id', authenticate, requireAdmin, updateDestinationValidator, handleValidationErrors, updateDestination);
router.delete('/:id', authenticate, requireAdmin, destinationIdParam, handleValidationErrors, deleteDestination);

export default router;
