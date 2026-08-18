/* eslint-disable @typescript-eslint/no-explicit-any */
import { t } from 'i18next';
import { z } from 'zod';

import { PageEditor } from '@/components/organisms/dataTables/PageEditorTable';
import { websiteUrl } from '@/configs/config';
import { urlJoin } from '@/utils/url';

// Simple schema for editorial content
const zodDefaultPage = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
});

export const EDITABLE_PAGES_DEFAULT: PageEditor[] = [
  // Home pages
  {
    page: 'home',
    lang: 'fr',
    url: urlJoin(websiteUrl),
  },
  {
    page: 'home',
    lang: 'en',
    url: urlJoin(websiteUrl, 'en'),
  },
  // Contact pages
  {
    page: 'contact',
    lang: 'fr',
    url: urlJoin(websiteUrl, 'contact'),
  },
  {
    page: 'contact',
    lang: 'en',
    url: urlJoin(websiteUrl, 'en/contact'),
  },
];

export const EDITABLE_PAGES_DEFAULT_SCHEMA: Record<
  string,
  { schema: z.ZodObject<any, any>; overrides?: Record<string, any> }
> = {
  home: {
    schema: zodDefaultPage,
    overrides: {
      title: {
        label: t('data.heroTitle'),
      },
      description: {
        type: 'textarea',
        description: t('data.htmlInfo'),
      },
    },
  },
  contact: {
    schema: zodDefaultPage,
    overrides: {
      title: {
        label: t('data.heroTitle'),
      },
      description: {
        type: 'textarea',
        description: t('data.htmlInfo'),
      },
    },
  },
};
