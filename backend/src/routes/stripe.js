import express from 'express';
import { createCheckoutSession, handleWebhook } from '../controllers/stripeController.js';
import { authenticate } from '../utils/authMiddleware.js';

const router = express.Router();

router.post('/checkout', authenticate, createCheckoutSession);
router.post('/webhook', handleWebhook);

export { router as stripeRoutes };
