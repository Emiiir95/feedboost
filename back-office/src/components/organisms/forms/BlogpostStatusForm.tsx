import { AdminBlogpostCreateBody, ZodAdminBlogpostCreateBody } from '@packages/sdk/src';
import { SnowForm } from '@snowpact/snowform';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import { getErrorsFromAPI } from '@/api/utils';
import { AdminApi, PublicApi } from '@/configs/api';
import { CacheKeys } from '@/configs/cacheKeys';
import { generateBlogpostStatusOptions } from '@/utils/blogpost';
import { zodPick } from '@/utils/zod';

type BlogpostStatusFormProps = {
  onSuccess: () => void;
  updateId: string;
};

async function getBlogpostById(id: string): Promise<Pick<AdminBlogpostCreateBody, 'status'>> {
  const { data } = await PublicApi.publicBlogpostGetOne(id);
  return {
    status: data.blogpost.status,
  };
}

export const BlogpostStatusForm = ({ onSuccess, updateId }: BlogpostStatusFormProps) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  return (
    <SnowForm
      schema={zodPick(ZodAdminBlogpostCreateBody, 'status')}
      fetchDefaultValues={() => getBlogpostById(updateId)}
      onSubmit={async values => {
        await AdminApi.adminBlogpostUpdate(updateId, {
          status: values.status,
        });
      }}
      onSuccess={() => {
        queryClient.invalidateQueries({ queryKey: CacheKeys.BLOGPOST(updateId) });
        queryClient.invalidateQueries({ queryKey: CacheKeys.BLOGPOSTS() });
        onSuccess();
      }}
      onSubmitError={(setManualFormErrors, error) => {
        setManualFormErrors(getErrorsFromAPI(error));
      }}
      overrides={{
        status: {
          options: generateBlogpostStatusOptions(t),
        },
      }}
    />
  );
};
