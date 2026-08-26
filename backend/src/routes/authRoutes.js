import express from 'express';
import { signup, login, updatePassword, getMe } from '../controllers/authController.js';
import { validateSignup, validateUpdatePassword } from '../middleware/validateInput.js';
import { authenticateToken } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/signup', validateSignup, signup);
router.post('/login', login);
router.patch('/update-password', authenticateToken, validateUpdatePassword, updatePassword);
router.get('/me', authenticateToken, getMe);

export default router;
