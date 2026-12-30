import { Router } from 'express';
import {
  addItineraryItem,
  deleteItineraryItem,
  listItinerary,
  updateItineraryItem,
} from '../controllers/itineraryController.js';
import { handleValidationErrors } from '../middleware/validate.js';
import {
  createItineraryValidator,
  itineraryItemParam,
  tripIdNestedParam,
  updateItineraryValidator,
} from '../validators/itineraryValidators.js';

const router = Router({ mergeParams: true });

router.get('/', tripIdNestedParam, handleValidationErrors, listItinerary);
router.post('/', createItineraryValidator, handleValidationErrors, addItineraryItem);
router.put('/:itemId', updateItineraryValidator, handleValidationErrors, updateItineraryItem);
router.delete('/:itemId', itineraryItemParam, handleValidationErrors, deleteItineraryItem);

export default router;
