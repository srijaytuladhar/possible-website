import { query } from '@/lib/db';

/**
 * Uploaded headshots are kept in the database: the filesystem of a serverless deployment is
 * read-only, so files written to public/ would fail or disappear.
 */

/** Uploads must be smaller than this */
export const MAX_PHOTO_BYTES = 1024 * 1024;

let schemaReady: Promise<unknown> | null = null;

export function ensureTeamPhotoSchema() {
  schemaReady ??= query(
    `CREATE TABLE IF NOT EXISTS team_photos (
      id VARCHAR(64) PRIMARY KEY,
      mime_type VARCHAR(50) NOT NULL,
      data BYTEA NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`
  ).catch((error) => {
    schemaReady = null;
    throw error;
  });
  return schemaReady;
}

/** Reads the type from the file contents, because the name and declared type can be wrong */
export function detectImageType(bytes: Buffer): string | null {
  const startsWith = (signature: string, offset = 0) =>
    bytes.subarray(offset, offset + signature.length).toString('latin1') === signature;

  if (startsWith('\xFF\xD8\xFF')) return 'image/jpeg';
  if (startsWith('\x89PNG\r\n\x1A\n')) return 'image/png';
  if (startsWith('GIF87a') || startsWith('GIF89a')) return 'image/gif';
  if (startsWith('RIFF') && startsWith('WEBP', 8)) return 'image/webp';
  return null;
}
