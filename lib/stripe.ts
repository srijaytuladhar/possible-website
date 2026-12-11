import Stripe from 'stripe';

let client: Stripe | null = null;

// Lazily created so the app (and `next build`) works without Stripe configured.
export function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new Error('Stripe is not configured: STRIPE_SECRET_KEY is missing');
  }
  if (!client) {
    client = new Stripe(key);
  }
  return client;
}
