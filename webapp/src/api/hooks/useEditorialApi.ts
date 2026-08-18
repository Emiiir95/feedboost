import { useQuery, QueryClient } from '@tanstack/react-query';
import { PublicApi } from '@/configs/api';
import { getSSRAxiosConfig } from '@/utils/ssr';

interface EditorialParams {
  page: string;
  lang: string;
}

const getEditorialQueryKey = (page: string, lang: string) => ['editorial', page, lang] as const;

export const useEditorial = ({ page, lang }: EditorialParams) => {
  return useQuery({
    queryKey: getEditorialQueryKey(page, lang),
    queryFn: async () => {
      const { data } = await PublicApi.publicEditorialGetOne({ page, lang });
      return data.editorial;
    },
    enabled: !!page && !!lang,
  });
};

export const prefetchEditorial = async (
  queryClient: QueryClient,
  { page, lang }: EditorialParams
) => {
  await queryClient.prefetchQuery({
    queryKey: getEditorialQueryKey(page, lang),
    queryFn: async () => {
      const { data } = await PublicApi.publicEditorialGetOne(
        { page, lang },
        getSSRAxiosConfig(queryClient)
      );
      return data.editorial;
    },
  });
};

// Helper to get editorial keys typed
export const getEditorialKey = <T = string>(
  editorial: { keys?: Record<string, unknown> } | null | undefined,
  key: string,
  defaultValue: T = '' as T
): T => {
  if (!editorial?.keys) return defaultValue;
  return (editorial.keys[key] as T) ?? defaultValue;
};
