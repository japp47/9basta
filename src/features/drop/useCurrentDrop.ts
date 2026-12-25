import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { apiRequest } from '@/api/client';
import { ENDPOINTS } from '@/api/endpoints';
import { DropSchema, type Drop, type DropStage } from './schemas';

export const dropKeys = {
  current: ['drop', 'current'] as const,
};

export function useCurrentDrop(): UseQueryResult<Drop> {
  return useQuery({
    queryKey: dropKeys.current,
    queryFn: ({ signal }) => apiRequest(ENDPOINTS.CURRENT_DROP, DropSchema, { signal }),
  });
}

/** Until the API answers, the site says "waitlist": it must never claim a sale that is not on. */
export function useDropStage(): DropStage {
  return useCurrentDrop().data?.stage ?? 'waitlist';
}
