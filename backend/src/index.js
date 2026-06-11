import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import { generateWorksheet } from './routes/generate.js';
import { authRoutes } from './routes/auth.js';
import { stripeRoutes } from './routes/stripe.js';
import { worksheetRoutes } from './routes/worksheets.js';
import { userRoutes } from './routes/user.js';

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());

// Stripe Webhook needs raw body, so define it before express.json()
app.use('/api/stripe/webhook', express.raw({ type: 'application/json' }));

app.use(express.json());

// Routes
app.use('/api/generate', generateWorksheet);
app.use('/api/auth', authRoutes);
app.use('/api/stripe', stripeRoutes);
app.use('/api/worksheets', worksheetRoutes);
app.use('/api/user', userRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(port, '0.0.0.0', () => {
  console.log(`Server listening on http://0.0.0.0:${port}`);
});
