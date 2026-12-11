import { NextRequest, NextResponse } from 'next/server';
import type Stripe from 'stripe';
import { getStripe } from '@/lib/stripe';
import { query } from '@/lib/db';

// Stripe webhook: records completed donations in the donations table.
// Configure in the Stripe dashboard (Developers > Webhooks) to send
// `checkout.session.completed`, `checkout.session.async_payment_succeeded` and
// `invoice.paid` to /api/stripe/webhook,
// then set the signing secret as STRIPE_WEBHOOK_SECRET.

async function recordDonation(params: {
  transactionId: string;
  name: string;
  email: string;
  amountCents: number;
  currency: string;
  donationType: string;
  campaign?: string;
  message?: string | null;
}) {
  // Stripe retries webhooks, so make recording idempotent on the Stripe id.
  const existing = await query('SELECT id FROM donations WHERE transaction_id = $1 LIMIT 1', [params.transactionId]);
  if (existing.rows.length > 0) return;

  await query(
    `INSERT INTO donations (donor_name, donor_email, amount, currency, donation_type, campaign, message, transaction_id, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'COMPLETED')`,
    [
      params.name,
      params.email,
      (params.amountCents / 100).toFixed(2),
      params.currency.toUpperCase(),
      params.donationType,
      params.campaign || 'General Healthcare Support',
      params.message || null,
      params.transactionId,
    ]
  );
}

export async function POST(req: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = req.headers.get('stripe-signature');
  if (!secret || !signature) {
    return NextResponse.json({ error: 'Webhook not configured' }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    // Signature verification needs the raw, unparsed body.
    const rawBody = await req.text();
    event = getStripe().webhooks.constructEvent(rawBody, signature, secret);
  } catch (err: any) {
    console.error('[Stripe Webhook] Signature verification failed:', err.message);
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  try {
    if (
      event.type === 'checkout.session.completed' ||
      event.type === 'checkout.session.async_payment_succeeded'
    ) {
      const session = event.data.object as Stripe.Checkout.Session;
      // Delayed methods (e.g. ACH) are "unpaid" at completion and are recorded
      // later via async_payment_succeeded.
      if (session.payment_status === 'paid') {
        const meta = session.metadata || {};
        await recordDonation({
          transactionId: session.id,
          name: meta.donor_name || session.customer_details?.name || 'Anonymous Donor',
          email: session.customer_details?.email || session.customer_email || '',
          amountCents: session.amount_total ?? 0,
          currency: session.currency || 'usd',
          donationType: meta.donation_type || 'ONE_TIME',
          campaign: meta.campaign,
          message: meta.hear_about ? `Heard about us via: ${meta.hear_about}` : null,
        });
      }
    } else if (event.type === 'invoice.paid') {
      // Renewals of monthly/annual gifts. The first invoice is already
      // recorded through checkout.session.completed.
      const invoice = event.data.object as Stripe.Invoice;
      if (invoice.billing_reason === 'subscription_cycle') {
        await recordDonation({
          transactionId: invoice.id as string,
          name: invoice.customer_name || 'Recurring Donor',
          email: invoice.customer_email || '',
          amountCents: invoice.amount_paid,
          currency: invoice.currency,
          donationType: 'RECURRING',
        });
      }
    }
  } catch (err: any) {
    console.error('[Stripe Webhook] Handler error:', err);
    // Non-2xx makes Stripe retry delivery.
    return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
