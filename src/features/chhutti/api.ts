import { apiRequest } from '@/api/client';
import { ENDPOINTS } from '@/api/endpoints';
import { RegisterResponseSchema, type RegisterRequest, type RegisterResponse } from './schemas';

/** Signing twice answers the same as signing once, so nobody can use this to check who is on the register. */
export function joinRegister(body: RegisterRequest): Promise<RegisterResponse> {
  return apiRequest(ENDPOINTS.CHHUTTI_REGISTER, RegisterResponseSchema, { method: 'POST', body });
}
