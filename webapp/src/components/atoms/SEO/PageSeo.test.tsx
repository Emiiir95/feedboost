// @vitest-environment jsdom
import { render } from '@testing-library/react';
import mockRouter from 'next-router-mock';
import { type ComponentProps, type ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DefaultSeoProps } from './DefaultSeo';
import { PageSeo } from './PageSeo';

vi.mock('next/router', () => import('next-router-mock'));

// next/head renders its children inline so the emitted tags land on document.head and are queryable.
vi.mock('next/head', () => ({
  __esModule: true,
  default: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

const defaultMeta: DefaultSeoProps = {
  title: 'Titre par défaut',
  description: 'Description par défaut',
  shareImage: 'https://example.com/share.png',
  logoImage: 'https://example.com/logo.png',
  websiteUrl: 'https://example.com',
  siteName: 'Example',
};

const renderSeo = (props: Partial<ComponentProps<typeof PageSeo>> = {}) => {
  render(<PageSeo defaultMeta={defaultMeta} {...props} />);
  return document.head;
};

describe('PageSeo', () => {
  beforeEach(() => {
    document.head.innerHTML = '';
    mockRouter.locales = ['fr', 'en'];
    mockRouter.defaultLocale = 'fr';
    mockRouter.locale = 'fr';
    mockRouter.setCurrentUrl('/blog/hello');
  });

  it('canonical and og:url carry the en locale and strip the query', () => {
    mockRouter.locale = 'en';
    mockRouter.setCurrentUrl('/blog/hello?utm_source=google');
    const head = renderSeo();

    const canonical = head.querySelector('link[rel="canonical"]')?.getAttribute('href');
    const ogUrl = head.querySelector('meta[property="og:url"]')?.getAttribute('content');

    expect(canonical).toBe('https://example.com/en/blog/hello');
    expect(ogUrl).toBe(canonical);
  });

  it('canonical has no locale prefix for the default locale', () => {
    mockRouter.locale = 'fr';
    mockRouter.setCurrentUrl('/blog/hello');
    const head = renderSeo();

    expect(head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe('https://example.com/blog/hello');
  });

  it('canonicalizes the en home page to the /en prefix', () => {
    mockRouter.locale = 'en';
    mockRouter.setCurrentUrl('/');
    const head = renderSeo();

    expect(head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe('https://example.com/en');
  });

  it('emits hreflang alternates for each locale plus x-default', () => {
    mockRouter.locale = 'en';
    mockRouter.setCurrentUrl('/blog/hello');
    const head = renderSeo();

    const href = (lang: string) => head.querySelector(`link[rel="alternate"][hreflang="${lang}"]`)?.getAttribute('href');
    expect(href('fr')).toBe('https://example.com/blog/hello');
    expect(href('en')).toBe('https://example.com/en/blog/hello');
    expect(href('x-default')).toBe('https://example.com/blog/hello');
  });

  it('prefers an explicit canonical prop and keeps og:url identical to it', () => {
    const head = renderSeo({ canonical: 'https://example.com/custom' });

    expect(head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe('https://example.com/custom');
    expect(head.querySelector('meta[property="og:url"]')?.getAttribute('content')).toBe('https://example.com/custom');
  });

  it('emits no robots directive by default', () => {
    const head = renderSeo();

    expect(head.querySelector('meta[name="robots"]')).toBeNull();
  });

  it('emits noindex when noRobots is set', () => {
    const head = renderSeo({ noRobots: true });

    expect(head.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex');
  });

  it('emits index, follow when withRobots is set', () => {
    const head = renderSeo({ withRobots: true });

    expect(head.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('index, follow');
  });

  it('prefers templateTitle and falls back to the default description', () => {
    const head = renderSeo({ templateTitle: 'Mon article' });

    expect(head.querySelector('title')?.textContent).toBe('Mon article | Example');
    expect(head.querySelector('meta[name="description"]')?.getAttribute('content')).toBe('Description par défaut');
  });

  it('keeps canonical equal to the self-locale hreflang (reciprocity)', () => {
    mockRouter.locale = 'en';
    mockRouter.setCurrentUrl('/blog/hello');
    const head = renderSeo();

    const canonical = head.querySelector('link[rel="canonical"]')?.getAttribute('href');
    const selfHreflang = head.querySelector('link[rel="alternate"][hreflang="en"]')?.getAttribute('href');
    expect(canonical).toBe('https://example.com/en/blog/hello');
    expect(selfHreflang).toBe(canonical);
  });

  it('single-language content emits no hreflang and forces the canonical to that language (de-dups the /en twin)', () => {
    mockRouter.locale = 'en';
    mockRouter.setCurrentUrl('/blog/bonjour');
    const head = renderSeo({ contentLanguage: 'fr' });

    expect(head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe('https://example.com/blog/bonjour');
    expect(head.querySelectorAll('link[rel="alternate"]')).toHaveLength(0);
  });

  it('lowercases an upper-cased contentLanguage so the canonical points at a served route', () => {
    mockRouter.locale = 'en';
    mockRouter.setCurrentUrl('/blog/bonjour');
    const head = renderSeo({ contentLanguage: 'FR' });

    // 'FR' must not leak into the URL as a /FR prefix (which Next never serves); it de-dups to the fr canonical.
    expect(head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe('https://example.com/blog/bonjour');
    expect(head.querySelectorAll('link[rel="alternate"]')).toHaveLength(0);
  });

  it('emits no hreflang for a single-locale site (self-referencing alternates are redundant)', () => {
    mockRouter.locales = ['fr'];
    mockRouter.locale = 'fr';
    mockRouter.setCurrentUrl('/blog/hello');
    const head = renderSeo();

    expect(head.querySelectorAll('link[rel="alternate"]')).toHaveLength(0);
    expect(head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe('https://example.com/blog/hello');
  });

  it('emits og:type when ogType is provided', () => {
    const head = renderSeo({ ogType: 'article' });

    expect(head.querySelector('meta[property="og:type"]')?.getAttribute('content')).toBe('article');
  });

  it('carries ?page=N on canonical, og:url and every hreflang for a paginated page', () => {
    mockRouter.locale = 'en';
    mockRouter.setCurrentUrl('/blog');
    const head = renderSeo({ page: 2 });

    const href = (lang: string) => head.querySelector(`link[rel="alternate"][hreflang="${lang}"]`)?.getAttribute('href');
    expect(head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe('https://example.com/en/blog?page=2');
    expect(head.querySelector('meta[property="og:url"]')?.getAttribute('content')).toBe('https://example.com/en/blog?page=2');
    expect(href('fr')).toBe('https://example.com/blog?page=2');
    expect(href('en')).toBe('https://example.com/en/blog?page=2');
    expect(href('x-default')).toBe('https://example.com/blog?page=2');
  });
});
