import siteConfigData from './siteConfig.json';

export interface SiteConfig {
  name: string;
  email: string;
  address: string;
  phone: string;
  website: string | null;
  googleMapsLink: string | null;
  facebookLink: string | null;
  youtubeLink: string | null;
  instagramLink: string | null;
  twitterLink: string | null;
  whatsappLink: string | null;
  linkedinLink: string | null;
}

export const siteConfig: SiteConfig = siteConfigData as SiteConfig;
