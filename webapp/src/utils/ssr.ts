import { dehydrate, DehydratedState, QueryClient } from '@tanstack/react-query';
import type { GetServerSidePropsContext } from 'next';
import type { AxiosRequestConfig } from 'axios';
import { createSSRAxiosConfig } from '@/configs/axios';

export const isFirstServerCall = (context: GetServerSidePropsContext): boolean => {
  const url = context.req?.url;
  return url ? url.indexOf('/_next/data/') === -1 : true;
};

export const getSSRAxiosConfig = (queryClient: QueryClient): AxiosRequestConfig | undefined => {
  return queryClient.getDefaultOptions().queries?.meta?.axiosConfig as AxiosRequestConfig | undefined;
};

export const prefetchQueries = async <T = unknown>(
  context: GetServerSidePropsContext,
  callback: (client: QueryClient, params: T) => Promise<void>,
  params: T
): Promise<DehydratedState | null> => {
  let queryClient: QueryClient | null = new QueryClient({
    defaultOptions: {
      queries: {
        meta: {
          axiosConfig: createSSRAxiosConfig(context),
        },
      },
    },
  });

  let dehydratedState: DehydratedState | null = null;
  try {
    await callback(queryClient, params);
    dehydratedState = dehydrate(queryClient);
  } catch (error) {
    console.error(error);
  } finally {
    queryClient.clear();
    queryClient = null;
  }

  return dehydratedState;
};

export const permanentRedirect = (destination: string) => {
  return {
    redirect: {
      destination,
      permanent: true,
    },
  };
};
