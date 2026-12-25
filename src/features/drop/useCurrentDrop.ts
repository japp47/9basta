import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { apiRequest } from '@/api/client';
import { ENDPOINTS } from '@/api/endpoints';
import { DropSchema, type Drop } from './schemas';

export const dropKeys = {
  current: ['drop', 'current'] as const,
};

export function useCurrentDrop(): UseQueryResult<Drop> {
  return useQuery({
    queryKey: dropKeys.current,
    queryFn: ({ signal }) => apiRequest(ENDPOINTS.CURRENT_DROP, DropSchema, { signal }),
  });
}
