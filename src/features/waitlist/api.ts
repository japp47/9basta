import { apiRequest } from '@/api/client';
import { ENDPOINTS } from '@/api/endpoints';
import { WaitlistResponseSchema, type WaitlistRequest, type WaitlistResponse } from './schemas';

/** Joining twice answers the same as joining once, so nobody can use this to check who is on the list. */
export function joinWaitlist(body: WaitlistRequest): Promise<WaitlistResponse> {
  return apiRequest(ENDPOINTS.DROP_WAITLIST, WaitlistResponseSchema, { method: 'POST', body });
}
