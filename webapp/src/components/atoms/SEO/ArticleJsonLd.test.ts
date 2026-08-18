import { describe, expect, it } from 'vitest';

import { buildArticleJsonLd } from './ArticleJsonLd';

// Serialize then parse so assertions run against the plain object that actually ships (no schema-dts union types).
const asPlain = (data: object): Record<string, unknown> => JSON.parse(JSON.stringify(data));

describe('buildArticleJsonLd', () => {
  it('maps the article fields to a BlogPosting', () => {
    const ld = asPlain(
      buildArticleJsonLd({
        title: 'Mon article',
        description: 'Un extrait.',
        images: ['https://example.com/hero.png'],
        datePublished: '2026-01-01T00:00:00.000Z',
        dateModified: '2026-01-02T00:00:00.000Z',
        inLanguage: 'fr',
        url: 'https://example.com/blog/mon-article',
        publisherName: 'Webapp Starter',
        publisherLogoUrl: 'https://example.com/images/logo-square.png',
      }),
    );

    expect(ld['@context']).toBe('https://schema.org');
    expect(ld['@type']).toBe('BlogPosting');
    expect(ld.headline).toBe('Mon article');
    expect(ld.description).toBe('Un extrait.');
    expect(ld.image).toEqual(['https://example.com/hero.png']);
    expect(ld.datePublished).toBe('2026-01-01T00:00:00.000Z');
    expect(ld.dateModified).toBe('2026-01-02T00:00:00.000Z');
    expect(ld.inLanguage).toBe('fr');
    expect(ld.mainEntityOfPage).toBe('https://example.com/blog/mon-article');
    expect(ld.author).toEqual({ '@type': 'Organization', name: 'Webapp Starter' });
    expect(ld.publisher).toEqual({
      '@type': 'Organization',
      name: 'Webapp Starter',
      logo: { '@type': 'ImageObject', url: 'https://example.com/images/logo-square.png' },
    });
  });

  it('omits optional fields when absent (no fabricated data)', () => {
    const ld = asPlain(
      buildArticleJsonLd({
        title: 'Sans extrait',
        images: [],
        url: 'https://example.com/blog/sans-extrait',
        publisherName: 'Webapp Starter',
        publisherLogoUrl: 'https://example.com/images/logo-square.png',
      }),
    );

    expect('description' in ld).toBe(false);
    expect('image' in ld).toBe(false);
    expect('datePublished' in ld).toBe(false);
    expect('inLanguage' in ld).toBe(false);
  });
});
