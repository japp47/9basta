import { env } from '@/config/env';

/**
 * The only logger. Silent in production builds; hook an error tracker in `report`
 * (scrub PII in its beforeSend) when one is chosen.
 */
export const logger = {
  warn(message: string, context?: unknown): void {
    if (env.isProd) return;
    console.warn(message, context); // eslint-disable-line no-console -- dev-only logger sink
  },
  error(message: string, context?: unknown): void {
    if (env.isProd) return;
    console.error(message, context); // eslint-disable-line no-console -- dev-only logger sink
  },
};
