import type { GetServerSideProps } from 'next';

import { PublicApi } from '@/configs/api';
import { BlogpostStatus } from '@/api/definitions';
import { websiteUrl } from '@/configs/config';
import { joinUrl } from '@/utils/url';

// This route only emits XML from getServerSideProps; the component never renders.
const SiteMap = () => null;

// Indexable static routes only — never list noindex pages (a sitemap advertises what should be indexed).
const STATIC_URLS = ['/', '/blog', '/contact'];

const LOCALES = ['fr', 'en'] as const;
const DEFAULT_LOCALE = 'fr';

// fr (default) has no prefix; other locales are served under their locale prefix.
const localizedLoc = (path: string, locale: string): string =>
  joinUrl(websiteUrl, locale === DEFAULT_LOCALE ? '' : `/${locale}`, path);

// One <url> per locale, each carrying the full set of hreflang alternates (+ x-default).
const urlEntry = (path: string): string => {
  const alternates = [
    ...LOCALES.map(locale => `<xhtml:link rel="alternate" hreflang="${locale}" href="${localizedLoc(path, locale)}"/>`),
    `<xhtml:link rel="alternate" hreflang="x-default" href="${localizedLoc(path, DEFAULT_LOCALE)}"/>`,
  ].join('');

  return LOCALES.map(locale => `<url><loc>${localizedLoc(path, locale)}</loc>${alternates}</url>`).join('');
};

// Single-language content (blog posts): one <url> at the content's own locale, no cross-locale twin.
const singleLocaleEntry = (path: string, locale: string): string => {
  const loc = localizedLoc(path, locale);
  return `<url><loc>${loc}</loc><xhtml:link rel="alternate" hreflang="${locale}" href="${loc}"/><xhtml:link rel="alternate" hreflang="x-default" href="${loc}"/></url>`;
};

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  res.setHeader('Content-Type', 'text/xml');

  // Absolute URLs are required; without a site URL every <loc> would be relative (an invalid sitemap) → emit none.
  if (!websiteUrl) {
    res.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" />');
    res.end();
    return { props: {} };
  }

  let blogEntries = '';
  try {
    const { data } = await PublicApi.publicBlogpostGetAll({ status: BlogpostStatus.ACTIVE });
    blogEntries = data.blogposts
      .map(blogpost => singleLocaleEntry(`/blog/${blogpost.slug}`, (blogpost.lang || DEFAULT_LOCALE).toLowerCase()))
      .join('');
  } catch (error) {
    console.error('sitemap: failed to load blogposts', error);
  }

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
  ${STATIC_URLS.map(urlEntry).join('')}${blogEntries}
</urlset>`;

  res.write(sitemap);
  res.end();

  return { props: {} };
};

export default SiteMap;
