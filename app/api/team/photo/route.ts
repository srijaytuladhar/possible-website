import { NextRequest } from 'next/server';
import { createHash } from 'crypto';
import { query } from '@/lib/db';
import { getAuthUser, canWriteContent } from '@/lib/auth';
import { jsonResponse, errorResponse, unauthorizedResponse, forbiddenResponse, handleOptions } from '@/lib/cors';
import { MAX_PHOTO_BYTES, detectImageType, ensureTeamPhotoSchema } from '@/lib/team-photos';

export async function OPTIONS() {
  return handleOptions();
}

// POST upload a headshot; returns the path to store in team_members.image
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
    if (file.size >= MAX_PHOTO_BYTES) {
      return errorResponse('Image must be smaller than 1 MB', 400);
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const mimeType = detectImageType(bytes);
    if (!mimeType) {
      return errorResponse('Invalid image. Allowed: JPG, PNG, WEBP, GIF', 400);
    }

    // The id comes from the contents, so a URL always serves the same image and can be cached
    const id = createHash('sha256').update(bytes).digest('hex');

    await ensureTeamPhotoSchema();
    await query(
      'INSERT INTO team_photos (id, mime_type, data) VALUES ($1, $2, $3) ON CONFLICT (id) DO NOTHING',
      [id, mimeType, bytes]
    );

    return jsonResponse({ success: true, url: `/api/team/photo/${id}` }, 201);
  } catch (error: any) {
    console.error('[Team Photo Upload Error]', error);
    return errorResponse('Image upload failed', 500);
  }
}
