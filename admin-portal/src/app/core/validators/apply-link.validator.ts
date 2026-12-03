import { Directive } from '@angular/core';
import { AbstractControl, NG_VALIDATORS, ValidationErrors, Validator, ValidatorFn } from '@angular/forms';

/**
 * Apply-link rules. Mirrors lib/apply-link.ts in the Next.js app (which also
 * validates on save) — keep both in sync.
 *
 * Accepted: https://… / http://… URLs, mailto:…, plain email addresses,
 * bare domains (forms.google.com/…, www.x.com) and site paths (/contact-us).
 */
const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const BARE_DOMAIN_RE = /^(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,}(?::\d{1,5})?(?:[/?#]\S*)?$/;

export const APPLY_LINK_HINT = 'Enter a full URL (https://...) or an email address.';

type ApplyLinkKind = 'email' | 'mailto' | 'web' | 'bare-domain' | 'internal';

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return (url.protocol === 'http:' || url.protocol === 'https:') && url.hostname.length > 0;
  } catch {
    return false;
  }
}

export function classifyApplyLink(raw: string | null | undefined): ApplyLinkKind | null {
  const value = (raw ?? '').trim();
  if (!value || /\s/.test(value)) return null;
  if (/^mailto:/i.test(value)) {
    try {
      return EMAIL_RE.test(decodeURIComponent(value.slice(7).split('?')[0])) ? 'mailto' : null;
    } catch {
      return null;
    }
  }
  if (/^https?:\/\//i.test(value)) return isHttpUrl(value) ? 'web' : null;
  if (EMAIL_RE.test(value)) return 'email';
  if (value.startsWith('/') && !value.startsWith('//')) return 'internal';
  if (BARE_DOMAIN_RE.test(value) && isHttpUrl(`https://${value}`)) return 'bare-domain';
  return null;
}

/** Same output as resolveApplyLink() on the public site; used for the admin preview button. */
export function resolveApplyHref(raw: string | null | undefined, jobTitle?: string): string | null {
  const value = (raw ?? '').trim();
  switch (classifyApplyLink(value)) {
    case 'email': {
      const subject = jobTitle?.trim() ? `Application for ${jobTitle.trim()}` : 'Application';
      return `mailto:${value}?subject=${encodeURIComponent(subject)}`;
    }
    case 'bare-domain':
      return `https://${value}`;
    case 'mailto':
    case 'web':
    case 'internal':
      return value;
    default:
      return null;
  }
}

/** Empty is allowed (the Apply button is simply hidden); anything else must be a URL or an email. */
export const applyLinkValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const value = typeof control.value === 'string' ? control.value.trim() : '';
  if (!value) return null;
  return classifyApplyLink(value) ? null : { applyLink: { message: APPLY_LINK_HINT } };
};

/** Template-driven forms: <input [(ngModel)]="x" appApplyLink #ctrl="ngModel"> */
@Directive({
  selector: '[appApplyLink][ngModel]',
  standalone: true,
  providers: [{ provide: NG_VALIDATORS, useExisting: ApplyLinkValidatorDirective, multi: true }]
})
export class ApplyLinkValidatorDirective implements Validator {
  validate(control: AbstractControl): ValidationErrors | null {
    return applyLinkValidator(control);
  }
}
