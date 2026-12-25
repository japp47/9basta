import { z } from 'zod';
import { HTTP_STATUS } from '@/constants/http';

export const APP_ERROR_KIND = {
  NETWORK: 'network',
  TIMEOUT: 'timeout',
  UNAUTHORIZED: 'unauthorized',
  FORBIDDEN: 'forbidden',
  NOT_FOUND: 'notFound',
  CONFLICT: 'conflict',
  VALIDATION: 'validation',
  RATE_LIMITED: 'rateLimited',
  SERVER: 'server',
  CONTRACT: 'contract',
} as const;

export type AppErrorKind = (typeof APP_ERROR_KIND)[keyof typeof APP_ERROR_KIND];

export class AppError extends Error {
  readonly kind: AppErrorKind;
  readonly fieldErrors: Record<string, string>;

  constructor(kind: AppErrorKind, message: string, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.name = 'AppError';
    this.kind = kind;
    this.fieldErrors = fieldErrors;
  }
}

/** Friendly copy per error kind. Raw server messages never reach the screen. */
export const APP_ERROR_MESSAGE: Record<AppErrorKind, string> = {
  network: 'You look offline. Check your connection and try again.',
  timeout: 'That took too long. Try again in a moment.',
  unauthorized: 'Your session ended. Join or sign in again to continue.',
  forbidden: 'That needs a Klub number.',
  notFound: 'We could not find that.',
  conflict: 'That already happened. Refresh to see the latest.',
  validation: 'Some details need fixing.',
  rateLimited: 'Too many tries. Wait a minute, then try again.',
  server: 'Something broke on our side. Try again in a moment.',
  contract: 'We got an answer we did not expect. Try again in a moment.',
};

const ErrorBodySchema = z.object({
  fieldErrors: z.record(z.string(), z.string()).optional(),
});

const STATUS_KIND: Partial<Record<number, AppErrorKind>> = {
  [HTTP_STATUS.BAD_REQUEST]: APP_ERROR_KIND.VALIDATION,
  [HTTP_STATUS.UNPROCESSABLE]: APP_ERROR_KIND.VALIDATION,
  [HTTP_STATUS.UNAUTHORIZED]: APP_ERROR_KIND.UNAUTHORIZED,
  [HTTP_STATUS.FORBIDDEN]: APP_ERROR_KIND.FORBIDDEN,
  [HTTP_STATUS.NOT_FOUND]: APP_ERROR_KIND.NOT_FOUND,
  [HTTP_STATUS.CONFLICT]: APP_ERROR_KIND.CONFLICT,
  [HTTP_STATUS.TOO_MANY_REQUESTS]: APP_ERROR_KIND.RATE_LIMITED,
};

export async function toAppError(response: Response): Promise<AppError> {
  const kind = STATUS_KIND[response.status] ?? APP_ERROR_KIND.SERVER;
  let fieldErrors: Record<string, string> = {};
  try {
    const parsed = ErrorBodySchema.safeParse(await response.json());
    if (parsed.success && parsed.data.fieldErrors) fieldErrors = parsed.data.fieldErrors;
  } catch {
    // Body was not JSON; the status is enough.
  }
  return new AppError(kind, APP_ERROR_MESSAGE[kind], fieldErrors);
}

export function toUserMessage(error: unknown): string {
  return error instanceof AppError ? error.message : APP_ERROR_MESSAGE.server;
}

export function isAppError(error: unknown, kind?: AppErrorKind): error is AppError {
  return error instanceof AppError && (kind === undefined || error.kind === kind);
}
