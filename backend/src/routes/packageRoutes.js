import { Router } from 'express';
import {
  createPackage,
  deletePackage,
  getPackage,
  listPackages,
  updatePackage,
} from '../controllers/packageController.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { handleValidationErrors } from '../middleware/validate.js';
import {
  createPackageValidator,
  listPackagesValidator,
  packageIdParam,
  updatePackageValidator,
} from '../validators/packageValidators.js';

const router = Router();

router.get('/', listPackagesValidator, handleValidationErrors, listPackages);
router.get('/:id', packageIdParam, handleValidationErrors, getPackage);
router.post('/', authenticate, requireAdmin, createPackageValidator, handleValidationErrors, createPackage);
router.put('/:id', authenticate, requireAdmin, updatePackageValidator, handleValidationErrors, updatePackage);
router.delete('/:id', authenticate, requireAdmin, packageIdParam, handleValidationErrors, deletePackage);

export default router;
