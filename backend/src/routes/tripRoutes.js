import { Router } from 'express';
import {
  createTrip,
  deleteTrip,
  getTrip,
  listMyTrips,
  updateTrip,
} from '../controllers/tripController.js';
import { authenticate } from '../middleware/auth.js';
import { handleValidationErrors } from '../middleware/validate.js';
import {
  createTripValidator,
  tripIdParam,
  updateTripValidator,
} from '../validators/tripValidators.js';
import itineraryRoutes from './itineraryRoutes.js';

const router = Router();

router.use(authenticate);

router.get('/', listMyTrips);
router.get('/:id', tripIdParam, handleValidationErrors, getTrip);
router.post('/', createTripValidator, handleValidationErrors, createTrip);
router.put('/:id', updateTripValidator, handleValidationErrors, updateTrip);
router.delete('/:id', tripIdParam, handleValidationErrors, deleteTrip);

router.use('/:tripId/itinerary', itineraryRoutes);

export default router;
