import { query } from '@/lib/db';
import type { SolutionSection } from '@/lib/solutions';

let schemaReady: Promise<unknown> | null = null;

/** Adds the sections column to databases created before it existed. Safe to repeat. */
export function ensureSolutionsSchema() {
  schemaReady ??= query(
    "ALTER TABLE solutions_projects ADD COLUMN IF NOT EXISTS sections_json JSONB NOT NULL DEFAULT '[]'::jsonb"
  ).catch((error) => {
    schemaReady = null;
    throw error;
  });
  return schemaReady;
}

/** Returns null when the request did not send sections, so an update leaves them unchanged. */
export function cleanSections(value: unknown): SolutionSection[] | null {
  if (!Array.isArray(value)) return null;
  return value
    .map((s) => ({
      heading: String(s?.heading ?? '').trim().replace(/:+$/, ''),
      body: String(s?.body ?? '').trim(),
    }))
    .filter((s) => s.body);
}
