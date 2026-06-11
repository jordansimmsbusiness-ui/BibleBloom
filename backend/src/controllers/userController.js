import db from '../models/db.js';

export const getSubscriptionStatus = (req, res) => {
  try {
    const user = db.prepare('SELECT active_subscriber, subscription_status, subscription_end_date FROM users WHERE id = ?').get(req.user.id);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      active: !!user.active_subscriber,
      status: user.subscription_status,
      endDate: user.subscription_end_date
    });
  } catch (error) {
    console.error('Subscription status error:', error);
    res.status(500).json({ error: 'Failed to fetch subscription status' });
  }
};
