import { ZodAdminBlogpostCreateBody } from '@packages/sdk/src';
import { SnowForm } from '@snowpact/snowform';
import { useQueryClient } from '@tanstack/react-query';
import { t } from 'i18next';

import { BlogpostStatus } from '@/api/definitions';
import { getErrorsFromAPI } from '@/api/utils';
import { AdminApi, PublicApi } from '@/configs/api';
import { CacheKeys } from '@/configs/cacheKeys';

type BlogpostFormProps = {
  onSubmitSuccess: (updateId: string | null) => void;
  updateId: string | null;
};

async function getBlogpostById(id: string) {
  const { data } = await PublicApi.publicBlogpostGetOne(id);
  return data.blogpost;
}

export const BlogpostForm = ({ onSubmitSuccess, updateId }: BlogpostFormProps) => {
  const queryClient = useQueryClient();

  return (
    <SnowForm
      schema={ZodAdminBlogpostCreateBody}
      fetchDefaultValues={updateId ? () => getBlogpostById(updateId) : undefined}
      onSubmit={async values => {
        if (updateId) {
          await AdminApi.adminBlogpostUpdate(updateId, values);
        } else {
          await AdminApi.adminBlogpostCreate(values);
        }
      }}
      onSuccess={() => {
        if (updateId) {
          queryClient.invalidateQueries({ queryKey: CacheKeys.BLOGPOST(updateId) });
        }
        queryClient.invalidateQueries({ queryKey: CacheKeys.BLOGPOSTS() });
        onSubmitSuccess(updateId);
      }}
      onSubmitError={(setManualFormErrors, error) => {
        setManualFormErrors(getErrorsFromAPI(error));
      }}
      overrides={
        {
          lang: {
            type: 'select',
            options: [
              { label: `🇹🇷 ${t('data.turkish')}`, value: 'tr' },
              { label: `🇫🇷 ${t('data.french')}`, value: 'fr' },
            ],
          },
          content: {
            type: 'rich-text',
            description: t('overrides.content'),
          },
          imageUrl: {
            type: 'media-library',
            emptyAsNull: true,
          },
          videoUrl: {
            type: 'text',
            placeholder: 'https://...',
            emptyAsNull: true,
          },
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } as any
      }
      defaultValues={{
        status: BlogpostStatus.DRAFT,
        lang: 'fr',
      }}
    />
  );
};
