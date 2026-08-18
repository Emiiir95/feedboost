import { describe, expect, it } from 'vitest';

import { buildOrganizationJsonLd } from './OrganizationJsonLd';

// Serialize then parse so assertions run against the plain object that actually ships (no schema-dts union types).
const asPlain = (data: object): Record<string, unknown> => JSON.parse(JSON.stringify(data));

describe('buildOrganizationJsonLd', () => {
  it('builds an Organization with context, name, url and logo', () => {
    const ld = asPlain(
      buildOrganizationJsonLd({
        siteName: 'Webapp Starter',
        websiteUrl: 'https://example.com',
        logoUrl: 'https://example.com/images/logo-square.png',
      }),
    );

    expect(ld['@context']).toBe('https://schema.org');
    expect(ld['@type']).toBe('Organization');
    expect(ld.name).toBe('Webapp Starter');
    expect(ld.url).toBe('https://example.com');
    expect(ld.logo).toBe('https://example.com/images/logo-square.png');
  });

  it('adds sameAs, address, email and telephone when provided', () => {
    const ld = asPlain(
      buildOrganizationJsonLd({
        siteName: 'Webapp Starter',
        websiteUrl: 'https://example.com',
        logoUrl: 'https://example.com/images/logo-square.png',
        sameAs: ['https://www.facebook.com/example'],
        address: '1 rue de la Paix, 75002 Paris',
        email: 'contact@example.com',
        telephone: '01 23 45 67 89',
      }),
    );

    expect(ld.sameAs).toEqual(['https://www.facebook.com/example']);
    expect(ld.address).toBe('1 rue de la Paix, 75002 Paris');
    expect(ld.email).toBe('contact@example.com');
    expect(ld.telephone).toBe('01 23 45 67 89');
  });

  it('omits sameAs, address, email and telephone when absent or empty', () => {
    const ld = asPlain(
      buildOrganizationJsonLd({
        siteName: 'Webapp Starter',
        websiteUrl: 'https://example.com',
        logoUrl: 'https://example.com/images/logo-square.png',
        sameAs: [],
      }),
    );

    expect('sameAs' in ld).toBe(false);
    expect('address' in ld).toBe(false);
    expect('email' in ld).toBe(false);
    expect('telephone' in ld).toBe(false);
  });
});
