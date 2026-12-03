import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requirePermission } from '@/lib/permissions';
import { appendDateRange, appendSearch } from '@/lib/list-filters';
import { jsonResponse, errorResponse, handleOptions } from '@/lib/cors';

export async function OPTIONS() {
  return handleOptions();
}

// GET donations (Super Admin only, enforced via the DONATIONS permission)
// Query params: search, status, type, campaign, from (YYYY-MM-DD), to (YYYY-MM-DD)
export async function GET(req: NextRequest) {
  const guard = requirePermission(req, 'DONATIONS', 'view');
  if (guard instanceof NextResponse) return guard;

  try {
    const sp = req.nextUrl.searchParams;
    const conditions: string[] = [];
    const params: unknown[] = [];

    appendSearch(conditions, params, sp.get('search'), ['donor_name', 'donor_email', 'transaction_id', 'campaign', 'message']);

    const exactFilters: [string, string][] = [
      ['status', 'status'],
      ['type', 'donation_type'],
      ['campaign', 'campaign'],
    ];
    for (const [param, column] of exactFilters) {
      const value = sp.get(param);
      if (value && value !== 'ALL') {
        params.push(value);
        conditions.push(`${column} = $${params.length}`);
      }
    }

    appendDateRange(conditions, params, sp.get('from'), sp.get('to'));

    const where = conditions.length ? ` WHERE ${conditions.join(' AND ')}` : '';
    const res = await query(`SELECT * FROM donations${where} ORDER BY created_at DESC`, params);
    return jsonResponse({
      success: true,
      donations: res.rows,
    });
  } catch (error: any) {
    return errorResponse(error.message || 'Server error', 500);
  }
}

// POST record new donation / pledge (Public or Admin)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { donor_name, donor_email, amount, currency, donation_type, campaign, message } = body;

    if (!donor_name || !donor_email || !amount) {
      return errorResponse('Donor name, email, and amount are required', 400);
    }

    const txnId = `TXN-${Date.now().toString().slice(-6)}`;

    const res = await query(
      `INSERT INTO donations (donor_name, donor_email, amount, currency, donation_type, campaign, message, transaction_id, status)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'COMPLETED')
      RETURNING *`,
      [
        donor_name,
        donor_email,
        amount,
        currency || 'USD',
        donation_type || 'ONE_TIME',
        campaign || 'General Healthcare Support',
        message || null,
        txnId,
      ]
    );

    return jsonResponse({
      success: true,
      message: 'Thank you for your generous donation!',
      donation: res.rows[0],
    }, 201);
  } catch (error: any) {
    return errorResponse(error.message || 'Server error', 500);
  }
}
