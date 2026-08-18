import { ZodPublicInvitationRegisterBody } from '@packages/sdk/src';
import { SnowForm } from '@snowpact/snowform';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';

import { useRegisterInvitation } from '@/api/hooks/useInvitation';
import { getErrorsFromAPI } from '@/api/utils';
import { Button } from '@/components/shadcn/button';

type RegisterInvitationFormProps = {
  invitationId: string;
  email: string;
  userExists: boolean;
  onSuccess: () => void;
};

export const RegisterInvitationForm = ({ invitationId, email, userExists, onSuccess }: RegisterInvitationFormProps) => {
  const { t } = useTranslation();
  const registerMutation = useRegisterInvitation();

  const handleAcceptInvitation = async () => {
    await registerMutation.mutateAsync({ invitationId });
    onSuccess();
  };

  // If user already exists, show simple accept button
  if (userExists) {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2 text-center border-b pb-4">
          <h1 className="text-2xl font-bold">{t('registerInvitation.existingUserTitle')}</h1>
          <p className="text-sm text-muted-foreground">{t('registerInvitation.existingUserSubtitle')}</p>
          <p className="text-sm font-medium">{email}</p>
        </div>

        <Button onClick={handleAcceptInvitation} disabled={registerMutation.isPending} className="w-full">
          {registerMutation.isPending ? t('common.processing') : t('registerInvitation.acceptInvitation')}
        </Button>
      </div>
    );
  }

  // New user - show full registration form
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 text-center border-b pb-4">
        <h1 className="text-2xl font-bold">{t('registerInvitation.title')}</h1>
        <p className="text-sm text-muted-foreground">{t('registerInvitation.subtitle')}</p>
        <p className="text-sm font-medium">{email}</p>
      </div>

      <SnowForm
        schema={ZodPublicInvitationRegisterBody.omit({ invitationId: true }).extend({
          password: z.string().optional(),
        })}
        defaultValues={{
          phoneNumber: null,
        }}
        onSubmit={async values => {
          await registerMutation.mutateAsync({
            invitationId,
            ...values,
          });
        }}
        onSuccess={onSuccess}
        onSubmitError={(setManualFormErrors, error) => {
          setManualFormErrors(getErrorsFromAPI(error));
        }}
        overrides={{
          password: { type: 'password' },
        }}
      />
    </div>
  );
};
