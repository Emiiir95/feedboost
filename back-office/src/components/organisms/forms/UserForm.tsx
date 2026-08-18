import { SnowForm } from '@snowpact/snowform';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';

import { getErrorsFromAPI } from '@/api/utils';
import { AdminApi } from '@/configs/api';
import { CacheKeys } from '@/configs/cacheKeys';

const userUpdateSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  phoneNumber: z.string().nullable().optional(),
});

type UserFormProps = {
  onSubmitSuccess: () => void;
  userId: string;
};

async function getUserById(id: string) {
  const { data } = await AdminApi.adminUserGetById(id);
  return {
    firstName: data.firstName,
    lastName: data.lastName,
    phoneNumber: data.phoneNumber,
  };
}

export const UserForm = ({ onSubmitSuccess, userId }: UserFormProps) => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  return (
    <SnowForm
      schema={userUpdateSchema}
      fetchDefaultValues={() => getUserById(userId)}
      onSubmit={async values => {
        await AdminApi.adminUserUpdate(userId, {
          firstName: values.firstName,
          lastName: values.lastName,
          phoneNumber: values.phoneNumber,
        });
      }}
      onSuccess={() => {
        queryClient.invalidateQueries({ queryKey: CacheKeys.USERS() });
        queryClient.invalidateQueries({ queryKey: CacheKeys.USER(userId) });
        onSubmitSuccess();
      }}
      onSubmitError={(setManualFormErrors, error) => {
        setManualFormErrors(getErrorsFromAPI(error));
      }}
      overrides={{
        firstName: {
          label: t('data.firstName'),
          type: 'text',
        },
        lastName: {
          label: t('data.lastName'),
          type: 'text',
        },
        phoneNumber: {
          label: t('data.phone'),
          type: 'text',
          emptyAsNull: true,
        },
      }}
    />
  );
};
