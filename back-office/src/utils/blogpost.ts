import { AdminBlogpostCreateBodyStatus } from '@packages/sdk/src';
import { TFunction } from 'i18next';

const BLOGPOST_STATUS_OPTIONS_LABEL: Record<AdminBlogpostCreateBodyStatus, string> = {
  DRAFT: 'blogpost.status.draft',
  ACTIVE: 'blogpost.status.active',
  ARCHIVED: 'blogpost.status.archived',
};

const generateBlogpostStatusOptions = (t: TFunction): { label: string; value: string }[] => {
  return Object.values(AdminBlogpostCreateBodyStatus).map(status => ({
    label: t(BLOGPOST_STATUS_OPTIONS_LABEL[status as AdminBlogpostCreateBodyStatus]),
    value: status as string,
  }));
};

export { generateBlogpostStatusOptions };
