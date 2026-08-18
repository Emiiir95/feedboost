import '@/styles/globals.css';
import type { AppProps } from 'next/app';
import { appWithTranslation, useTranslation } from 'next-i18next';
import { QueryClient, QueryClientProvider, HydrationBoundary } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { useState, useEffect } from 'react';

import { DefaultSeo } from '@/components/atoms/SEO/DefaultSeo';
import { OrganizationJsonLd } from '@/components/atoms/SEO/OrganizationJsonLd';
import { setupSnowFormConfig } from '@/configs/setupSnowForm';
import { useDefaultSeoValues } from '@/configs/siteSettings';

function App({ Component, pageProps }: AppProps) {
  const { t } = useTranslation();
  const defaultSeoValues = useDefaultSeoValues();

  useEffect(() => {
    setupSnowFormConfig(t);
  }, [t]);
  
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 5 * 60 * 1000,
            refetchOnWindowFocus: false,
            retry: 0,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <HydrationBoundary state={pageProps.dehydratedState}>
        <DefaultSeo {...defaultSeoValues} />
        <OrganizationJsonLd />
        <Component {...pageProps} />
        <Toaster position="top-right" />
      </HydrationBoundary>
    </QueryClientProvider>
  );
}

export default appWithTranslation(App);
