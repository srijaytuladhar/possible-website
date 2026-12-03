export interface CsvColumn<T> {
  header: string;
  value: (row: T) => unknown;
}

/**
 * Escapes one CSV cell. Values starting with = + - @ (or tab/CR) are prefixed with '
 * so spreadsheet apps don't execute them as formulas — these records come from
 * public website forms.
 */
function csvCell(value: unknown): string {
  let str = value === null || value === undefined ? '' : String(value);
  if (/^[=+\-@\t\r]/.test(str)) str = `'${str}`;
  return /[",\r\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
}

export function toCsv<T>(rows: T[], columns: CsvColumn<T>[]): string {
  const lines = [columns.map(c => csvCell(c.header)).join(',')];
  for (const row of rows) {
    lines.push(columns.map(c => csvCell(c.value(row))).join(','));
  }
  return lines.join('\r\n');
}

export function downloadCsv<T>(filename: string, rows: T[], columns: CsvColumn<T>[]): void {
  // BOM so Excel opens UTF-8 (Nepali names, accents) correctly
  const blob = new Blob(['﻿' + toCsv(rows, columns)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/** YYYY-MM-DD in local time, for file names. */
export function todayStamp(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
