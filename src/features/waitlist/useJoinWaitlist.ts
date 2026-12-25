import { useMutation, type UseMutationResult } from '@tanstack/react-query';
import { joinWaitlist } from './api';
import type { WaitlistRequest, WaitlistResponse } from './schemas';

export function useJoinWaitlist(): UseMutationResult<WaitlistResponse, Error, WaitlistRequest> {
  return useMutation({ mutationFn: joinWaitlist });
}
