import { describe, expect, it } from 'vitest';

import { getCanonicalUrl, getPathWithoutTrailingSlash } from './utils';

const BASE = 'https://example.com';

describe('getCanonicalUrl', () => {
  it('builds the plain URL for the default locale', () => {
    expect(getCanonicalUrl({ baseUrl: BASE, asPath: '/blog/hello', locale: 'fr', defaultLocale: 'fr' })).toBe(
      'https://example.com/blog/hello',
    );
  });

  it('prefixes the locale for a non-default locale (en)', () => {
    expect(getCanonicalUrl({ baseUrl: BASE, asPath: '/blog/hello', locale: 'en', defaultLocale: 'fr' })).toBe(
      'https://example.com/en/blog/hello',
    );
  });

  it('strips the query string', () => {
    expect(getCanonicalUrl({ baseUrl: BASE, asPath: '/blog/hello?utm_source=x', locale: 'fr', defaultLocale: 'fr' })).toBe(
      'https://example.com/blog/hello',
    );
  });

  it('strips the hash', () => {
    expect(getCanonicalUrl({ baseUrl: BASE, asPath: '/blog/hello#section', locale: 'fr', defaultLocale: 'fr' })).toBe(
      'https://example.com/blog/hello',
    );
  });

  it('strips query and hash together on a non-default locale', () => {
    expect(getCanonicalUrl({ baseUrl: BASE, asPath: '/blog/hello?utm=1#top', locale: 'en', defaultLocale: 'fr' })).toBe(
      'https://example.com/en/blog/hello',
    );
  });

  it('canonicalizes the default-locale home page without a trailing slash', () => {
    expect(getCanonicalUrl({ baseUrl: BASE, asPath: '/', locale: 'fr', defaultLocale: 'fr' })).toBe('https://example.com');
  });

  it('canonicalizes the en home page to the /en prefix', () => {
    expect(getCanonicalUrl({ baseUrl: BASE, asPath: '/', locale: 'en', defaultLocale: 'fr' })).toBe('https://example.com/en');
  });

  it('treats missing locale information as the default locale', () => {
    expect(getCanonicalUrl({ baseUrl: BASE, asPath: '/contact' })).toBe('https://example.com/contact');
  });

  it('keeps page 1 as the clean URL without a ?page query', () => {
    expect(getCanonicalUrl({ baseUrl: BASE, asPath: '/blog', locale: 'fr', defaultLocale: 'fr', page: 1 })).toBe(
      'https://example.com/blog',
    );
  });

  it('appends ?page=N after the en locale prefix for page > 1', () => {
    expect(getCanonicalUrl({ baseUrl: BASE, asPath: '/blog', locale: 'en', defaultLocale: 'fr', page: 2 })).toBe(
      'https://example.com/en/blog?page=2',
    );
  });

  it('strips an incoming query then re-appends the canonical ?page=N', () => {
    expect(getCanonicalUrl({ baseUrl: BASE, asPath: '/blog?page=2', locale: 'fr', defaultLocale: 'fr', page: 2 })).toBe(
      'https://example.com/blog?page=2',
    );
  });

  it('canonicalizes a hard-written ?page=1 URL to the clean page-1 URL', () => {
    expect(getCanonicalUrl({ baseUrl: BASE, asPath: '/blog?page=1', locale: 'fr', defaultLocale: 'fr', page: 1 })).toBe(
      'https://example.com/blog',
    );
  });
});

describe('getPathWithoutTrailingSlash', () => {
  it('joins the base and the path', () => {
    expect(getPathWithoutTrailingSlash(BASE, '/contact')).toBe('https://example.com/contact');
  });

  it('returns the base when no path is given', () => {
    expect(getPathWithoutTrailingSlash(BASE)).toBe(BASE);
  });
});
