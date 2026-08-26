import express from 'express';
import { getOwnerDashboard } from '../controllers/ownerController.js';
import { authenticateToken, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authenticateToken, authorizeRoles('STORE_OWNER'));

router.get('/dashboard', getOwnerDashboard);

export default router;
