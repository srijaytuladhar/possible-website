const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Appends an inclusive created_at date range (YYYY-MM-DD) to a WHERE clause.
 * Invalid dates are ignored rather than passed to SQL.
 */
export function appendDateRange(
  conditions: string[],
  params: unknown[],
  from: string | null,
  to: string | null,
  column = 'created_at'
) {
  if (from && ISO_DATE.test(from)) {
    params.push(from);
    conditions.push(`${column} >= $${params.length}::date`);
  }
  if (to && ISO_DATE.test(to)) {
    params.push(to);
    conditions.push(`${column} < ($${params.length}::date + INTERVAL '1 day')`);
  }
}

/** Appends an ILIKE search across the given columns. */
export function appendSearch(conditions: string[], params: unknown[], search: string | null, columns: string[]) {
  const term = search?.trim();
  if (!term) return;
  params.push(`%${term}%`);
  const idx = params.length;
  conditions.push(`(${columns.map((c) => `${c}::text ILIKE $${idx}`).join(' OR ')})`);
}
