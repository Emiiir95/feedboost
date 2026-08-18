import { useRouter } from 'next/router';
import type { BlogPosting, WithContext } from 'schema-dts';

import { useDefaultSeoValues } from '@/configs/siteSettings';
import { JsonLd } from './JsonLd';
import { getCanonicalUrl } from './utils';

export const buildArticleJsonLd = (params: {
  title: string;
  description?: string;
  images: string[];
  datePublished?: string;
  dateModified?: string;
  inLanguage?: string;
  url: string;
  publisherName: string;
  publisherLogoUrl: string;
}): WithContext<BlogPosting> => ({
  '@context': 'https://schema.org',
  '@type': 'BlogPosting',
  headline: params.title,
  ...(params.description ? { description: params.description } : {}),
  ...(params.images.length > 0 ? { image: params.images } : {}),
  ...(params.datePublished ? { datePublished: params.datePublished } : {}),
  ...(params.dateModified ? { dateModified: params.dateModified } : {}),
  ...(params.inLanguage ? { inLanguage: params.inLanguage } : {}),
  mainEntityOfPage: params.url,
  author: { '@type': 'Organization', name: params.publisherName },
  publisher: {
    '@type': 'Organization',
    name: params.publisherName,
    logo: { '@type': 'ImageObject', url: params.publisherLogoUrl },
  },
});

type ArticleInput = {
  title: string;
  extract?: string | null;
  imageUrl?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  lang?: string | null;
};

export const ArticleJsonLd = ({ article }: { article: ArticleInput }) => {
  const router = useRouter();
  const { siteName, websiteUrl, logoImage } = useDefaultSeoValues();

  // Single-language content: keep mainEntityOfPage on the article's own language so it matches PageSeo's canonical.
  const contentLanguage = article.lang?.toLowerCase();

  return (
    <JsonLd
      id="article"
      data={buildArticleJsonLd({
        title: article.title,
        description: article.extract ?? undefined,
        images: [article.imageUrl].filter((url): url is string => Boolean(url)),
        datePublished: article.createdAt ?? undefined,
        dateModified: article.updatedAt ?? undefined,
        inLanguage: contentLanguage,
        url: getCanonicalUrl({
          baseUrl: websiteUrl,
          asPath: router.asPath,
          locale: contentLanguage ?? router.locale,
          defaultLocale: router.defaultLocale,
        }),
        publisherName: siteName,
        publisherLogoUrl: logoImage,
      })}
    />
  );
};
