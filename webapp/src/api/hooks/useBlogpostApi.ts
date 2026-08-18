import { QueryClient, useQuery } from '@tanstack/react-query';
import { PublicBlogpostGetAllParams } from '@packages/sdk/src';
import { PublicApi } from '@/configs/api';
import { getSSRAxiosConfig } from '@/utils/ssr';
import { BlogpostStatus } from '@/api/definitions';

// ----------
// GET PAGINATED BLOGPOSTS (carries totalCount for crawlable ?page=N pagination)
// ----------
export const usePaginatedBlogposts = (params: Pick<PublicBlogpostGetAllParams, 'limit' | 'offset' | 'lang'>) => {
  return useQuery({
    queryKey: ['blogposts', 'paginated', params.lang, params.offset],
    queryFn: async () => {
      const response = await PublicApi.publicBlogpostGetAll({
        status: BlogpostStatus.ACTIVE,
        limit: params.limit,
        offset: params.offset,
        lang: params.lang,
      });
      return response.data;
    },
  });
};

export const prefetchPaginatedBlogposts = async (
  queryClient: QueryClient,
  params: Pick<PublicBlogpostGetAllParams, 'limit' | 'offset' | 'lang'>
) => {
  return queryClient.fetchQuery({
    queryKey: ['blogposts', 'paginated', params.lang, params.offset],
    queryFn: async () => {
      const { data } = await PublicApi.publicBlogpostGetAll(
        {
          status: BlogpostStatus.ACTIVE,
          limit: params.limit,
          offset: params.offset,
          lang: params.lang,
        },
        getSSRAxiosConfig(queryClient)
      );
      return data;
    },
  });
};

// ----------
// GET ONE BLOGPOST
// ----------
export const useBlogpostGetOne = (slug: string) => {
  return useQuery({
    queryKey: ['blogpost', slug],
    queryFn: async () => {
      const response = await PublicApi.publicBlogpostGetOne(slug);
      return response.data.blogpost;
    },
  });
};

export const prefetchBlogpostGetOne = async (queryClient: QueryClient, params: { slug: string }) => {
  await queryClient.prefetchQuery({
    queryKey: ['blogpost', params.slug],
    queryFn: async () => {
      const { data } = await PublicApi.publicBlogpostGetOne(params.slug, getSSRAxiosConfig(queryClient));
      return data.blogpost;
    },
  });
};
