import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { AdminApi, PublicApi } from '@/configs/api';
import { CacheKeys } from '@/configs/cacheKeys';

export const useGetAllInvitations = () => {
  return useQuery({
    queryKey: CacheKeys.INVITATIONS(),
    queryFn: async () => {
      const { data } = await AdminApi.adminInvitationGetAll();
      return data.invitations;
    },
  });
};

export const useCreateInvitation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (email: string) => {
      await AdminApi.adminInvitationCreate({ email });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CacheKeys.INVITATIONS() });
    },
  });
};

export const useResendInvitation = () => {
  return useMutation({
    mutationFn: async (invitationId: string) => {
      await AdminApi.adminInvitationResend(invitationId);
    },
  });
};

export const useDeleteInvitation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (invitationId: string) => {
      await AdminApi.adminInvitationDelete(invitationId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CacheKeys.INVITATIONS() });
    },
  });
};

// Public hooks
export const useGetInvitation = (invitationId: string) => {
  return useQuery({
    queryKey: ['invitation', invitationId],
    queryFn: async () => {
      const { data } = await PublicApi.publicInvitationGetOne(invitationId);
      return {
        invitation: data.invitation,
        userExists: data.userExists,
      };
    },
    enabled: !!invitationId,
  });
};

export const useRegisterInvitation = () => {
  return useMutation({
    mutationFn: async (data: {
      invitationId: string;
      firstName?: string;
      lastName?: string;
      password?: string;
      phoneNumber?: string | null;
    }) => {
      await PublicApi.publicInvitationRegister(data);
    },
  });
};
