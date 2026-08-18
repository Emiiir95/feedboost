import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
  LoginParams,
  loginRequest,
  LoginResponseType,
  ResetPasswordParams,
  resetPasswordRequest,
  ResetPasswordResponseType,
} from '../lib/auth';

export const useLoginMutation = ({
  onSuccess,
}: {
  onSuccess?: (response: LoginResponseType, params: LoginParams) => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation<LoginResponseType, void, LoginParams>({
    mutationFn: params => loginRequest(params),
    onSuccess: (data, params) => {
      queryClient.removeQueries();
      if (onSuccess) {
        onSuccess(data, params);
      }
    },
  });
};

export const useResetPasswordMutation = ({
  onSuccess,
}: {
  onSuccess?: (response: ResetPasswordResponseType, params: ResetPasswordParams) => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation<ResetPasswordResponseType, void, ResetPasswordParams>({
    mutationFn: params => resetPasswordRequest(params),
    onSuccess: (data, params) => {
      queryClient.removeQueries();
      if (onSuccess) {
        onSuccess(data, params);
      }
    },
  });
};
