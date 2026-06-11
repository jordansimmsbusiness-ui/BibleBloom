import express from 'express';
import { getSubscriptionStatus } from '../controllers/userController.js';
import { authenticate } from '../utils/authMiddleware.js';

const router = express.Router();

router.get('/subscription', authenticate, getSubscriptionStatus);

export { router as userRoutes };
