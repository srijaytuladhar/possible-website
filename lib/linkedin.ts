/**
 * Admins often paste "linkedin.com/in/name" without https://, which a browser reads as a page on this
 * website. Returns a full address; anything that is not text is returned unchanged.
 */
export function normalizeLinkedin<T>(value: T): T | string {
  if (typeof value !== 'string') return value;
  const link = value.trim();
  if (!link || /^https?:\/\//i.test(link)) return link;

  const path = link.replace(/^[/@]+/, '');
  if (/^[\w-]+(\.[\w-]+)+(\/|$)/.test(path)) return `https://${path}`; // starts with a domain
  return `https://www.linkedin.com/${/^(in|company)\//i.test(path) ? path : `in/${path}`}`;
}

export function withFullLinkedin<T extends { linkedin?: string | null }>(member: T): T {
  return { ...member, linkedin: normalizeLinkedin(member.linkedin) };
}
