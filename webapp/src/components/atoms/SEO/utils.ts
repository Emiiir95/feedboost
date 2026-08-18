import { joinUrl } from '@/utils/url';

export function getPathWithoutTrailingSlash(baseUrl: string, appendPath?: string): string {
  let pathToFormat = baseUrl;
  if (appendPath) {
    pathToFormat = joinUrl(baseUrl, appendPath);
  }
  return pathToFormat.split('?')[0];
}

type CanonicalUrlParams = {
  baseUrl: string;
  asPath: string;
  locale?: string;
  defaultLocale?: string;
  page?: number;
};

// router.asPath drops the locale prefix; re-add it (except for the default locale) so translated pages
// don't self-canonicalize to the default-locale URL. Query string and hash are stripped; a page > 1 is
// re-appended as ?page=N after the locale-prefixed URL so paginated pages self-canonicalize.
export function getCanonicalUrl({ baseUrl, asPath, locale, defaultLocale, page }: CanonicalUrlParams): string {
  const localePrefix = locale && locale !== defaultLocale ? `/${locale}` : '';
  const cleanPath = asPath.split('?')[0].split('#')[0];
  const url = getPathWithoutTrailingSlash(baseUrl, `${localePrefix}${cleanPath}`);
  return page && page > 1 ? `${url}?page=${page}` : url;
}
