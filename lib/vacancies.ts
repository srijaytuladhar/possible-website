import { classifyApplyLink, resolveApplyLink } from '@/lib/apply-link';

export interface Vacancy {
  id: number;
  section_type: string;
  title: string;
  subtitle?: string | null;
  department?: string | null;
  location?: string | null;
  employment_type?: string | null;
  description: string;
  requirements?: string | null;
  reports_to?: string | null;
  works_with?: string | null;
  /** One responsibility per line */
  responsibilities?: string | null;
  /** Replaces the standard "how to apply" wording */
  application_process?: string | null;
  link_url?: string | null;
  image_url?: string | null;
  deadline?: string | null;
  /** The full vacancy announcement: an uploaded file or a link to one */
  pdf_url?: string | null;
}

/** The page for one vacancy; this is the address that gets shared */
export function vacancyPath(vacancy: Pick<Vacancy, 'id'>): string {
  return `/get-involved/work-with-us/vacancy/${vacancy.id}`;
}

/** Returns a safe href for the vacancy PDF, or null when there is none. Email addresses are not PDFs. */
export function resolvePdfLink(value: string | null | undefined): string | null {
  const kind = classifyApplyLink(value);
  if (kind === null || kind === 'email' || kind === 'mailto') return null;
  return resolveApplyLink(value)?.href ?? null;
}
