import { useRouter } from 'next/router';
import type { BreadcrumbList, WithContext } from 'schema-dts';

import { useDefaultSeoValues } from '@/configs/siteSettings';
import { JsonLd } from './JsonLd';
import { getCanonicalUrl } from './utils';

// A BreadcrumbList needs >= 2 items; each item URL must be absolute.
export const buildBreadcrumbJsonLd = (items: { name: string; url: string }[]): WithContext<BreadcrumbList> => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.name,
    item: item.url,
  })),
});

type BreadcrumbItem = { name: string; path: string };

// `path` is a relative asPath ('/', '/blog', router.asPath); absolute locale-aware URLs are derived here.
export const BreadcrumbJsonLd = ({ items }: { items: BreadcrumbItem[] }) => {
  const router = useRouter();
  const { websiteUrl } = useDefaultSeoValues();

  // A BreadcrumbList with fewer than 2 items is invalid; render nothing.
  if (items.length < 2) {
    return null;
  }

  return (
    <JsonLd
      id="breadcrumb"
      data={buildBreadcrumbJsonLd(
        items.map(item => ({
          name: item.name,
          url: getCanonicalUrl({
            baseUrl: websiteUrl,
            asPath: item.path,
            locale: router.locale,
            defaultLocale: router.defaultLocale,
          }),
        })),
      )}
    />
  );
};
