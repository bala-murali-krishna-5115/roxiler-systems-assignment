import express from 'express';
import {
  getDashboardStats,
  addUser,
  getUsers,
  addStore,
  getStores,
  getAvailableOwners
} from '../controllers/adminController.js';
import { validateAddUser, validateAddStore } from '../middleware/validateInput.js';
import { authenticateToken, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// Guard all admin routes with JWT auth and ADMIN role check
router.use(authenticateToken, authorizeRoles('ADMIN'));

router.get('/dashboard-stats', getDashboardStats);
router.post('/users', validateAddUser, addUser);
router.get('/users', getUsers);
router.post('/stores', validateAddStore, addStore);
router.get('/stores', getStores);
router.get('/available-owners', getAvailableOwners);

export default router;
