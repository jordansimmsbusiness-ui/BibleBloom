import Stripe from 'stripe';
import dotenv from 'dotenv';
import db from '../models/db.js';

dotenv.config();

const getStripe = () => new Stripe(process.env.STRIPE_SECRET_KEY || 'dummy_key');

export const createCheckoutSession = async (req, res) => {
  try {
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: 'FaithLearn Studio Premium',
              description: 'Unlimited worksheet generation & downloads, all grade levels (Pre-K–5th)',
            },
            unit_amount: 1000,
            recurring: {
              interval: 'month',
            },
          },
          quantity: 1,
        },
      ],
      mode: 'subscription',
      metadata: {
        userId: req.user?.id,
      },
      success_url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/subscription/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/subscription/cancel`,
    });

    res.json({ id: session.id, url: session.url });
  } catch (error) {
    console.error('Stripe error:', error);
    res.status(500).json({ error: 'Failed to create checkout session' });
  }
};

export const handleWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;
  const stripe = getStripe();

  try {
    event = stripe.webhooks.constructEvent(
      req.body, // Note: This needs raw body for verification
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error(`Webhook Error: ${err.message}`);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const userId = session.metadata.userId;
    const stripeCustomerId = session.customer;
    const stripeSubscriptionId = session.subscription;

    if (userId) {
      // Fetch subscription to get end date
      const subscription = await stripe.subscriptions.retrieve(stripeSubscriptionId);
      const endDate = new Date(subscription.current_period_end * 1000).toISOString();

      db.prepare(
        'UPDATE users SET active_subscriber = 1, stripe_customer_id = ?, stripe_subscription_id = ?, subscription_status = ?, subscription_end_date = ? WHERE id = ?'
      ).run(stripeCustomerId, stripeSubscriptionId, 'active', endDate, userId);
      console.log(`User ${userId} subscription activated until ${endDate}.`);
    }
  }

  if (event.type === 'customer.subscription.updated' || event.type === 'customer.subscription.deleted') {
    const subscription = event.data.object;
    const stripeSubscriptionId = subscription.id;
    const status = subscription.status;
    const active = status === 'active' || status === 'trialing' ? 1 : 0;
    const endDate = new Date(subscription.current_period_end * 1000).toISOString();

    db.prepare(
      'UPDATE users SET active_subscriber = ?, subscription_status = ?, subscription_end_date = ? WHERE stripe_subscription_id = ?'
    ).run(active, status, endDate, stripeSubscriptionId);
    console.log(`Subscription ${stripeSubscriptionId} updated: ${status}.`);
  }

  res.json({ received: true });
};
