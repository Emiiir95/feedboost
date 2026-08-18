// @vitest-environment jsdom
import { render } from '@testing-library/react';
import { type ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DefaultSeo, DefaultSeoProps } from './DefaultSeo';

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

describe('DefaultSeo', () => {
  beforeEach(() => {
    document.head.innerHTML = '';
  });

  it('does not emit a site-wide canonical (canonical is page-specific, owned by PageSeo)', () => {
    render(<DefaultSeo {...defaultMeta} />);

    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();
  });

  it('does not emit a root og:url (og:url is page-specific, owned by PageSeo)', () => {
    render(<DefaultSeo {...defaultMeta} />);

    expect(document.head.querySelector('meta[property="og:url"]')).toBeNull();
  });
});
