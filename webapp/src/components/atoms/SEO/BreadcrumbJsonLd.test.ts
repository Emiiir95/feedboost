import { describe, expect, it } from 'vitest';

import { buildBreadcrumbJsonLd } from './BreadcrumbJsonLd';

// Serialize then parse so assertions run against the plain object that actually ships (no schema-dts union types).
const asPlain = (data: object): Record<string, unknown> => JSON.parse(JSON.stringify(data));

describe('buildBreadcrumbJsonLd', () => {
  it('builds a BreadcrumbList with sequential positions and absolute item URLs', () => {
    const ld = asPlain(
      buildBreadcrumbJsonLd([
        { name: 'Accueil', url: 'https://example.com/' },
        { name: 'Blog', url: 'https://example.com/blog' },
        { name: 'Mon article', url: 'https://example.com/blog/mon-article' },
      ]),
    );

    expect(ld['@type']).toBe('BreadcrumbList');
    expect(ld.itemListElement).toEqual([
      { '@type': 'ListItem', position: 1, name: 'Accueil', item: 'https://example.com/' },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://example.com/blog' },
      { '@type': 'ListItem', position: 3, name: 'Mon article', item: 'https://example.com/blog/mon-article' },
    ]);
  });
});
