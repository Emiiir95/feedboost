import type { Organization, WithContext } from 'schema-dts';

import { siteConfig } from '@/configs/siteConfig';
import { useDefaultSeoValues } from '@/configs/siteSettings';
import { JsonLd } from './JsonLd';

export const buildOrganizationJsonLd = (params: {
  siteName: string;
  websiteUrl: string;
  logoUrl: string;
  sameAs?: string[];
  address?: string;
  email?: string;
  telephone?: string;
}): WithContext<Organization> => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: params.siteName,
  url: params.websiteUrl,
  logo: params.logoUrl,
  ...(params.sameAs && params.sameAs.length > 0 ? { sameAs: params.sameAs } : {}),
  ...(params.address ? { address: params.address } : {}),
  ...(params.email ? { email: params.email } : {}),
  ...(params.telephone ? { telephone: params.telephone } : {}),
});

// Site-wide Organization node; render once in _app. Social profiles feed sameAs (never WhatsApp / a maps link).
export const OrganizationJsonLd = () => {
  const { siteName, websiteUrl, logoImage } = useDefaultSeoValues();

  if (!websiteUrl) {
    return null;
  }

  const sameAs = [
    siteConfig.facebookLink,
    siteConfig.instagramLink,
    siteConfig.youtubeLink,
    siteConfig.twitterLink,
    siteConfig.linkedinLink,
  ].filter((url): url is string => Boolean(url));

  return (
    <JsonLd
      id="organization"
      data={buildOrganizationJsonLd({
        siteName,
        websiteUrl,
        logoUrl: logoImage,
        sameAs,
        address: siteConfig.address || undefined,
        email: siteConfig.email || undefined,
        telephone: siteConfig.phone || undefined,
      })}
    />
  );
};
