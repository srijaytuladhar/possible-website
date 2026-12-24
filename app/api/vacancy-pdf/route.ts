import { NextRequest } from 'next/server';
import { createHash } from 'crypto';
import { query } from '@/lib/db';
import { getAuthUser, canWriteContent } from '@/lib/auth';
import { jsonResponse, errorResponse, unauthorizedResponse, forbiddenResponse, handleOptions } from '@/lib/cors';
import { MAX_PDF_BYTES, ensureVacancyPdfSchema } from '@/lib/vacancy-pdfs';

export async function OPTIONS() {
  return handleOptions();
}

// POST upload a vacancy PDF; returns the path to store in work_with_us_items.pdf_url
export async function POST(req: NextRequest) {
  const auth = getAuthUser(req);
  if (!auth) {
    return unauthorizedResponse();
  }
  if (!canWriteContent(auth.role)) {
    return forbiddenResponse('Read-only users cannot upload files');
  }

  try {
    const file = (await req.formData()).get('file');
    if (!(file instanceof File)) {
      return errorResponse('No file provided', 400);
    }
    if (file.size >= MAX_PDF_BYTES) {
      return errorResponse('PDF must be smaller than 4 MB', 400);
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    // Read from the file contents, because the name and declared type can be wrong
    if (bytes.subarray(0, 5).toString('latin1') !== '%PDF-') {
      return errorResponse('Only PDF files are allowed', 400);
    }

    // The id comes from the contents, so a URL always serves the same file and can be cached
    const id = createHash('sha256').update(bytes).digest('hex');

    await ensureVacancyPdfSchema();
    await query('INSERT INTO vacancy_pdfs (id, data) VALUES ($1, $2) ON CONFLICT (id) DO NOTHING', [id, bytes]);

    return jsonResponse({ success: true, url: `/api/vacancy-pdf/${id}` }, 201);
  } catch (error: any) {
    console.error('[Vacancy PDF Upload Error]', error);
    return errorResponse('PDF upload failed', 500);
  }
}
