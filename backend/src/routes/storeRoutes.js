import express from 'express';
import { getStoresForUser, submitRating } from '../controllers/storeController.js';
import { validateRating } from '../middleware/validateInput.js';
import { authenticateToken, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authenticateToken);

router.get('/', authorizeRoles('NORMAL_USER', 'ADMIN'), getStoresForUser);
router.post('/:storeId/rate', authorizeRoles('NORMAL_USER'), validateRating, submitRating);

export default router;
