import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { errorResponse } from '@/lib/cors';
import { ensureVacancyPdfSchema } from '@/lib/vacancy-pdfs';

// GET an uploaded vacancy PDF (public, as it is linked from the website)
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-f0-9]{64}$/.test(id)) {
    return errorResponse('PDF not found', 404);
  }

  try {
    await ensureVacancyPdfSchema();
    const res = await query('SELECT data FROM vacancy_pdfs WHERE id = $1', [id]);
    if (res.rows.length === 0) {
      return errorResponse('PDF not found', 404);
    }

    return new NextResponse(new Uint8Array(res.rows[0].data), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'inline; filename="vacancy.pdf"',
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error: any) {
    console.error('[Vacancy PDF Error]', error);
    return errorResponse('Server error', 500);
  }
}
