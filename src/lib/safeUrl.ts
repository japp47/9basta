import { SAFE_URL_PROTOCOLS } from '@/constants/security';

/** Returns a normalised href for http(s)/mailto URLs, or undefined for anything else (javascript:, data:, …). */
export function toSafeHref(raw: string): string | undefined {
  try {
    const url = new URL(raw, window.location.origin);
    return SAFE_URL_PROTOCOLS.has(url.protocol) ? url.href : undefined;
  } catch {
    return undefined;
  }
}

/** Same-origin check for redirect-style params, so ?next= cannot send people off-site. */
export function isSameOriginPath(raw: string): boolean {
  try {
    return new URL(raw, window.location.origin).origin === window.location.origin;
  } catch {
    return false;
  }
}
