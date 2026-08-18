/* eslint-disable @typescript-eslint/no-explicit-any */
import { SnowForm } from '@snowpact/snowform';
import { z } from 'zod';

import { getErrorsFromAPI } from '@/api/utils';
import { AdminApi, PublicApi } from '@/configs/api';

type UpdateParams = { page: string; lang: string };

type PageEditorFormProps<T extends z.ZodObject<any, any>> = {
  onSubmitSuccess: () => void;
  updateParams: UpdateParams;
  schema: T;
  overrides?: Record<string, any>;
};

async function getPageEditorById<T extends z.ZodObject<any, any>>(updateParams: UpdateParams): Promise<T> {
  const { data } = await PublicApi.publicEditorialGetOne(
    {
      page: updateParams.page,
      lang: updateParams.lang,
    },
    { skipToast: true }
  );
  return data.editorial.keys as unknown as T;
}

export const PageEditorForm = <T extends z.ZodObject<any, any>>({
  onSubmitSuccess,
  updateParams,
  schema,
  overrides,
}: PageEditorFormProps<T>) => {
  return (
    <SnowForm
      key={`${updateParams.page}-${updateParams.lang}`}
      schema={schema}
      fetchDefaultValues={() => getPageEditorById<T>(updateParams)}
      onSubmit={async values => {
        await AdminApi.adminEditorialUpsert({
          page: updateParams.page,
          lang: updateParams.lang,
          keys: values,
          mode: 'replace',
        });
      }}
      onSuccess={() => {
        onSubmitSuccess();
      }}
      onSubmitError={(setManualFormErrors, error) => {
        setManualFormErrors(getErrorsFromAPI(error));
      }}
      overrides={overrides as any}
    />
  );
};
