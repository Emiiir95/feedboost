import { ZodAdminInvitationCreateBody } from '@packages/sdk/src';
import { SnowForm } from '@snowpact/snowform';
import { useQueryClient } from '@tanstack/react-query';

import { getErrorsFromAPI } from '@/api/utils';
import { AdminApi } from '@/configs/api';
import { CacheKeys } from '@/configs/cacheKeys';

type InvitationFormProps = {
  onSuccess: () => void;
};

export const InvitationForm = ({ onSuccess }: InvitationFormProps) => {
  const queryClient = useQueryClient();

  return (
    <SnowForm
      schema={ZodAdminInvitationCreateBody}
      onSubmit={async values => {
        await AdminApi.adminInvitationCreate(values);
      }}
      onSuccess={() => {
        queryClient.invalidateQueries({ queryKey: CacheKeys.INVITATIONS() });
        onSuccess();
      }}
      onSubmitError={(setManualFormErrors, error) => {
        setManualFormErrors(getErrorsFromAPI(error));
      }}
    />
  );
};
