import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { AdminApi } from '@/configs/api';
import { CacheKeys } from '@/configs/cacheKeys';

export const useGetAllMedias = () => {
  return useQuery({
    queryKey: CacheKeys.MEDIA_LIBRARY(),
    queryFn: async () => {
      const { data } = await AdminApi.adminMediaGetAll();
      return data;
    },
  });
};

export const useDeleteMedia = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (mediaId: string) => {
      await AdminApi.adminMediaDelete(mediaId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CacheKeys.MEDIA_LIBRARY() });
    },
  });
};

export const useUploadMedia = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File) => {
      return AdminApi.adminMediaCreate({ image: file });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CacheKeys.MEDIA_LIBRARY() });
    },
  });
};
