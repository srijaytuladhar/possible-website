import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requirePermission } from '@/lib/permissions';
import { jsonResponse, errorResponse, handleOptions } from '@/lib/cors';

export async function OPTIONS() {
  return handleOptions();
}

// GET a single donation record (Super Admin only, enforced via the DONATIONS permission)
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const guard = requirePermission(req, 'DONATIONS', 'view');
  if (guard instanceof NextResponse) return guard;

  const { id } = await params;
  if (!/^\d+$/.test(id)) {
    return errorResponse('Invalid donation id', 400);
  }

  try {
    const res = await query('SELECT * FROM donations WHERE id = $1', [id]);
    if (res.rows.length === 0) {
      return errorResponse('Donation not found', 404);
    }
    return jsonResponse({ success: true, donation: res.rows[0] });
  } catch (error: any) {
    return errorResponse(error.message || 'Server error', 500);
  }
}
