import { useTranslation } from 'next-i18next';

import { DefaultSeoProps } from '@/components/atoms/SEO/DefaultSeo';
import { joinUrl } from '@/utils/url';

import { websiteUrl } from './config';

export const useDefaultSeoValues = (): DefaultSeoProps => {
  const { t } = useTranslation();

  return {
    title: t('seo.default.title'),
    description: t('seo.default.description'),
    siteName: t('seo.default.siteName'),
    websiteUrl: websiteUrl || '',
    // Absolute URLs: OG/Twitter crawlers and JSON-LD require fully-qualified image URLs.
    shareImage: joinUrl(websiteUrl, '/images/og.png'),
    logoImage: joinUrl(websiteUrl, '/images/logo-square.png'),
    robots: 'index, follow',
    sitemapUrl: '/sitemap.xml',
    keywords: t('seo.default.keywords'),
  };
};
