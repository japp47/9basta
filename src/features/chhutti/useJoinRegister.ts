import { useMutation, type UseMutationResult } from '@tanstack/react-query';
import { joinRegister } from './api';
import type { RegisterRequest, RegisterResponse } from './schemas';

export function useJoinRegister(): UseMutationResult<RegisterResponse, Error, RegisterRequest> {
  return useMutation({ mutationFn: joinRegister });
}
