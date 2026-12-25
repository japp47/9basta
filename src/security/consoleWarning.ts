import { env } from '@/config/env';
import { CONSOLE_WARNING_STYLE, SELF_XSS_WARNING_BODY, SELF_XSS_WARNING_TITLE } from '@/constants/security';

/** Called once from main.tsx. The only console call allowed in production. */
export function showSelfXssWarning(): void {
  if (!env.isProd) return;
  console.warn(`%c${SELF_XSS_WARNING_TITLE}`, CONSOLE_WARNING_STYLE); // eslint-disable-line no-console -- self-XSS warning
  console.warn(SELF_XSS_WARNING_BODY); // eslint-disable-line no-console -- self-XSS warning
}
