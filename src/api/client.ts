import type { z } from 'zod';
import { env } from '@/config/env';
import { REQUEST_TIMEOUT_MS } from '@/constants/http';
import { APP_ERROR_KIND, APP_ERROR_MESSAGE, AppError, toAppError } from './errors';

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  signal?: AbortSignal;
}

/** Absolute URL for an API path; a relative base resolves against this origin. */
export function apiUrl(path: string): string {
  return new URL(`${env.apiBaseUrl}${path}`, window.location.origin).href;
}

/**
 * Every network call goes through here: timeout, credentials (HttpOnly cookie session),
 * status → AppError mapping, and runtime validation of the response contract.
 */
export async function apiRequest<T>(path: string, schema: z.ZodType<T>, options: RequestOptions = {}): Promise<T> {
  const timeout = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
  const signal = options.signal ? AbortSignal.any([options.signal, timeout]) : timeout;

  let response: Response;
  try {
    response = await fetch(apiUrl(path), {
      method: options.method ?? 'GET',
      credentials: 'include',
      headers: options.body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal,
    });
  } catch (error) {
    if (options.signal?.aborted) throw error;
    const kind = timeout.aborted ? APP_ERROR_KIND.TIMEOUT : APP_ERROR_KIND.NETWORK;
    throw new AppError(kind, APP_ERROR_MESSAGE[kind]);
  }

  if (!response.ok) throw await toAppError(response);

  const parsed = schema.safeParse(await response.json());
  if (!parsed.success) throw new AppError(APP_ERROR_KIND.CONTRACT, APP_ERROR_MESSAGE.contract);
  return parsed.data;
}
