import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router-dom';

import { useGetInvitation } from '@/api/hooks/useInvitation';
import { RegisterInvitationForm } from '@/components/organisms/forms/RegisterInvitationForm';

export const RegisterInvitationPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const invitationId = searchParams.get('invitationId') ?? '';

  const { data, isLoading, error } = useGetInvitation(invitationId);

  const handleSuccess = () => {
    navigate('/login');
  };

  if (!invitationId) {
    return (
      <div className="flex flex-col items-center gap-2 text-center mt-4">
        <h1 className="text-2xl font-bold text-red-600">{t('registerInvitation.invalidLink')}</h1>
        <p className="text-sm text-muted-foreground">{t('registerInvitation.invalidLinkMessage')}</p>
        <a href="/login" className="text-sm mt-4 underline-offset-4 hover:underline">
          {t('authentification.backToLogin')}
        </a>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center gap-2 text-center mt-4">
        <p>{t('common.processing')}</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex flex-col items-center gap-2 text-center mt-4">
        <h1 className="text-2xl font-bold text-red-600">{t('registerInvitation.expired')}</h1>
        <p className="text-sm text-muted-foreground">{t('registerInvitation.expiredMessage')}</p>
        <a href="/login" className="text-sm mt-4 underline-offset-4 hover:underline">
          {t('authentification.backToLogin')}
        </a>
      </div>
    );
  }

  return (
    <RegisterInvitationForm
      invitationId={invitationId}
      email={data.invitation.email}
      userExists={data.userExists}
      onSuccess={handleSuccess}
    />
  );
};
