import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { errorResponse } from '@/lib/cors';
import { ensureTeamPhotoSchema } from '@/lib/team-photos';

// GET an uploaded headshot (public, as it is shown on the website)
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-f0-9]{64}$/.test(id)) {
    return errorResponse('Photo not found', 404);
  }

  try {
    await ensureTeamPhotoSchema();
    const res = await query('SELECT mime_type, data FROM team_photos WHERE id = $1', [id]);
    if (res.rows.length === 0) {
      return errorResponse('Photo not found', 404);
    }

    return new NextResponse(new Uint8Array(res.rows[0].data), {
      headers: {
        'Content-Type': res.rows[0].mime_type,
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error: any) {
    console.error('[Team Photo Error]', error);
    return errorResponse('Server error', 500);
  }
}
