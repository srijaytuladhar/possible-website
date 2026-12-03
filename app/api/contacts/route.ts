import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requirePermission } from '@/lib/permissions';
import { appendDateRange, appendSearch } from '@/lib/list-filters';
import { jsonResponse, errorResponse, handleOptions } from '@/lib/cors';

export async function OPTIONS() {
  return handleOptions();
}

// GET contact inquiries / queries (Super Admin only, enforced via the QUERIES permission)
// Query params: status, office, search, from (YYYY-MM-DD), to (YYYY-MM-DD)
export async function GET(req: NextRequest) {
  const guard = requirePermission(req, 'QUERIES', 'view');
  if (guard instanceof NextResponse) return guard;

  try {
    const searchParams = req.nextUrl.searchParams;
    const conditions: string[] = [];
    const params: unknown[] = [];

    const status = searchParams.get('status');
    if (status && status !== 'ALL') {
      params.push(status);
      conditions.push(`status = $${params.length}`);
    }

    const office = searchParams.get('office');
    if (office && office !== 'ALL') {
      params.push(office);
      conditions.push(`office_entity = $${params.length}`);
    }

    appendSearch(conditions, params, searchParams.get('search'), ['name', 'email', 'subject', 'message']);
    appendDateRange(conditions, params, searchParams.get('from'), searchParams.get('to'));

    const where = conditions.length ? ` WHERE ${conditions.join(' AND ')}` : '';
    const res = await query(`SELECT * FROM contact_inquiries${where} ORDER BY created_at DESC`, params);
    return jsonResponse({
      success: true,
      inquiries: res.rows,
    });
  } catch (error: any) {
    return errorResponse(error.message || 'Server error', 500);
  }
}

// POST submit contact inquiry (Public)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, subject, message, office_entity } = body;

    if (!name || !email || !message) {
      return errorResponse('Name, email, and message are required', 400);
    }

    const res = await query(
      `INSERT INTO contact_inquiries (name, email, subject, message, office_entity, status)
      VALUES ($1, $2, $3, $4, $5, 'NEW')
      RETURNING *`,
      [name, email, subject || 'General Inquiry', message, office_entity || 'Sambhav (Possible), Nepal']
    );

    return jsonResponse({
      success: true,
      message: 'Your inquiry has been received. Our team will contact you shortly.',
      inquiry: res.rows[0],
    }, 201);
  } catch (error: any) {
    return errorResponse(error.message || 'Server error', 500);
  }
}
