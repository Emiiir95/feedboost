import { AdminUserGetAll200UsersItem } from '@packages/sdk/src';
import { useQuery, UseQueryOptions } from '@tanstack/react-query';

import { AdminApi } from '@/configs/api';

export type UserLite = AdminUserGetAll200UsersItem;

export const useGetAllUsers = (options?: UseQueryOptions<UserLite[], Error>) => {
  return useQuery<UserLite[], Error>({
    queryKey: ['users', 'all'],
    queryFn: async () => {
      const response = await AdminApi.adminUserGetAll();
      return response.data.users;
    },
    ...options,
  });
};
