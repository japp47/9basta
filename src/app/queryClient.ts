import { QueryClient } from '@tanstack/react-query';
import { APP_ERROR_KIND, isAppError } from '@/api/errors';
import { QUERY_RETRY_COUNT, QUERY_STALE_TIME_MS } from '@/constants/http';

const RETRYABLE = new Set<string>([APP_ERROR_KIND.NETWORK, APP_ERROR_KIND.TIMEOUT, APP_ERROR_KIND.SERVER, APP_ERROR_KIND.RATE_LIMITED]);

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: QUERY_STALE_TIME_MS,
        refetchOnWindowFocus: false,
        // Only retry failures that might pass next time; a 404 or 422 will not.
        retry: (count, error) => count < QUERY_RETRY_COUNT && (!isAppError(error) || RETRYABLE.has(error.kind)),
      },
      mutations: { retry: false },
    },
  });
}
