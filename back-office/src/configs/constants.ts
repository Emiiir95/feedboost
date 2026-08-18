import { websiteUrl } from './config';

export const getWebsiteBaseUrl = () => {
  return websiteUrl;
};

export const WebsitePage = {
  actuality: (slug: string) => `${getWebsiteBaseUrl()}blog/${slug}`,
};

export const UserRole = {
  ADMIN: 'ADMIN',
  EDITOR: 'EDITOR',
  USER: 'USER',
} as const;
