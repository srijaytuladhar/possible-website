import { NextRequest } from 'next/server';
import { getStripe } from '@/lib/stripe';
import { jsonResponse, errorResponse, handleOptions } from '@/lib/cors';

export async function OPTIONS() {
  return handleOptions();
}

const MIN_AMOUNT_USD = 1;
const MAX_AMOUNT_USD = 100000;

type Frequency = 'one-time' | 'monthly' | 'annual';

// POST: create a Stripe Checkout Session for a donation and return its hosted URL.
// The amount is validated here (never trusted from the client) and the donation
// is only recorded in the database once Stripe confirms payment via the webhook.
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { firstName, lastName, email, amount, frequency, paymentMethod, hearAbout } = body;

    const frequencyValue: Frequency = ['one-time', 'monthly', 'annual'].includes(frequency)
      ? frequency
      : 'one-time';

    const amountUsd = Number(amount);
    if (!Number.isFinite(amountUsd) || amountUsd < MIN_AMOUNT_USD || amountUsd > MAX_AMOUNT_USD) {
      return errorResponse(`Donation amount must be between $${MIN_AMOUNT_USD} and $${MAX_AMOUNT_USD}`, 400);
    }
    if (!firstName || !lastName || typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email)) {
      return errorResponse('First name, last name, and a valid email are required', 400);
    }

    const unitAmount = Math.round(amountUsd * 100);
    const donorName = `${String(firstName).trim()} ${String(lastName).trim()}`;
    const recurring = frequencyValue !== 'one-time';
    const origin = process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin;

    const metadata: Record<string, string> = {
      donor_name: donorName.slice(0, 150),
      donation_type: frequencyValue === 'one-time' ? 'ONE_TIME' : frequencyValue === 'monthly' ? 'MONTHLY' : 'ANNUAL',
      campaign: 'General Healthcare Support',
      ...(hearAbout ? { hear_about: String(hearAbout).slice(0, 200) } : {}),
    };

    const productData = {
      name: recurring
        ? `${frequencyValue === 'monthly' ? 'Monthly' : 'Annual'} donation to Possible`
        : 'Donation to Possible',
    };

    const session = await getStripe().checkout.sessions.create({
      mode: recurring ? 'subscription' : 'payment',
      customer_email: email,
      // "Card" restricts to cards; "Bank Transfer" lets Stripe offer the other
      // methods enabled on the account (e.g. ACH) instead of hard-coding one.
      ...(paymentMethod === 'card' ? { allowed_payment_method_types: ['card' as const] } : {}),
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: 'usd',
            unit_amount: unitAmount,
            product_data: productData,
            ...(recurring ? { recurring: { interval: frequencyValue === 'monthly' ? ('month' as const) : ('year' as const) } } : {}),
          },
        },
      ],
      metadata,
      ...(recurring
        ? { subscription_data: { metadata } }
        : { payment_intent_data: { metadata, receipt_email: email } }),
      success_url: `${origin}/donate?status=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/donate?status=cancelled`,
    });

    return jsonResponse({ success: true, url: session.url });
  } catch (error: any) {
    console.error('[Stripe Checkout Error]', error);
    return errorResponse('Unable to start the donation checkout. Please try again later.', 500);
  }
}
