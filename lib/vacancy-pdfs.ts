import { query } from '@/lib/db';

/**
 * Uploaded vacancy PDFs are kept in the database: the filesystem of a serverless deployment is
 * read-only, so files written to public/ would fail or disappear.
 */

/** Uploads must be smaller than this; serverless hosts reject request bodies above about 4.5 MB */
export const MAX_PDF_BYTES = 4 * 1024 * 1024;

let schemaReady: Promise<unknown> | null = null;

/** Adds the newer vacancy columns and the PDF table on first use */
export function ensureVacancyPdfSchema() {
  schemaReady ??= query(
    `ALTER TABLE work_with_us_items ADD COLUMN IF NOT EXISTS pdf_url TEXT;
     ALTER TABLE work_with_us_items
       ADD COLUMN IF NOT EXISTS reports_to TEXT,
       ADD COLUMN IF NOT EXISTS works_with TEXT,
       ADD COLUMN IF NOT EXISTS responsibilities TEXT,
       ADD COLUMN IF NOT EXISTS application_process TEXT;
     CREATE TABLE IF NOT EXISTS vacancy_pdfs (
       id VARCHAR(64) PRIMARY KEY,
       data BYTEA NOT NULL,
       created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
     )`
  ).catch((error) => {
    schemaReady = null;
    throw error;
  });
  return schemaReady;
}
