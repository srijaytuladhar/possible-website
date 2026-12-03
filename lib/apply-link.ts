/**
 * Apply-link handling for Work With Us vacancies.
 *
 * Admins type anything into "Link / Apply URL": a full URL, a bare domain, or
 * an email address. Rendering that raw value as <a href> made emails and bare
 * domains relative links (e.g. /get-involved/work-with-us/recruitment@...).
 *
 * The Angular admin has a matching validator in
 * admin-portal/src/app/core/validators/apply-link.validator.ts — keep the rules in sync.
 */

const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
// host.tld[:port][/path|?query|#hash], optional leading www.
const BARE_DOMAIN_RE = /^(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,}(?::\d{1,5})?(?:[/?#]\S*)?$/;

export type ApplyLinkKind = 'email' | 'mailto' | 'web' | 'internal';

export interface ResolvedApplyLink {
  href: string;
  kind: ApplyLinkKind;
  /** true for http(s) links: open in a new tab with rel="noopener noreferrer" */
  external: boolean;
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return (url.protocol === 'http:' || url.protocol === 'https:') && url.hostname.length > 0;
  } catch {
    return false;
  }
}

export function isEmailAddress(value: string): boolean {
  return EMAIL_RE.test(value);
}

/** Classifies a trimmed apply value, or returns null if it is not a usable link. */
export function classifyApplyLink(raw: string | null | undefined): ApplyLinkKind | 'bare-domain' | null {
  const value = (raw ?? '').trim();
  if (!value || /\s/.test(value)) return null;

  if (/^mailto:/i.test(value)) {
    const address = value.slice('mailto:'.length).split('?')[0];
    try {
      return isEmailAddress(decodeURIComponent(address)) ? 'mailto' : null;
    } catch {
      return null; // malformed %-escape
    }
  }
  if (/^https?:\/\//i.test(value)) return isHttpUrl(value) ? 'web' : null;
  if (isEmailAddress(value)) return 'email';
  // Site-root paths (e.g. /contact-us) are valid internal links; protocol-relative (//x) is not.
  if (value.startsWith('/') && !value.startsWith('//')) return 'internal';
  if (BARE_DOMAIN_RE.test(value) && isHttpUrl(`https://${value}`)) return 'bare-domain';
  return null;
}

export function isValidApplyLink(raw: string | null | undefined): boolean {
  return classifyApplyLink(raw) !== null;
}

/**
 * Turns the admin-entered value into a safe absolute href.
 *  - plain email            -> mailto:<email>?subject=Application for <job title>
 *  - mailto:/http:/https:   -> used as is
 *  - bare domain            -> https:// prefixed
 *  - empty / invalid        -> null (hide the Apply button)
 */
export function resolveApplyLink(value: string | null | undefined, jobTitle?: string): ResolvedApplyLink | null {
  const trimmed = (value ?? '').trim();
  const kind = classifyApplyLink(trimmed);

  switch (kind) {
    case 'email': {
      const subject = jobTitle?.trim() ? `Application for ${jobTitle.trim()}` : 'Application';
      return { href: `mailto:${trimmed}?subject=${encodeURIComponent(subject)}`, kind: 'email', external: false };
    }
    case 'mailto':
      return { href: trimmed, kind: 'mailto', external: false };
    case 'web':
      return { href: trimmed, kind: 'web', external: true };
    case 'bare-domain':
      return { href: `https://${trimmed}`, kind: 'web', external: true };
    case 'internal':
      return { href: trimmed, kind: 'internal', external: false };
    default:
      return null;
  }
}

export const APPLY_LINK_ERROR = 'Enter a full URL (https://...) or an email address.';
