import { t } from 'i18next';
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { LoginResponseType } from '@/api/lib/auth';
import { ForgetPasswordForm } from '@/components/organisms/forms/ForgetPasswordForm';
import { LoginForm } from '@/components/organisms/forms/LoginForm';
import { useAuthContext } from '@/contexts/AuthContext';

export const AuthPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { saveToken } = useAuthContext();

  const [showedForm, setShowedForm] = useState<'login' | 'forgetPassword'>('login');
  const [resetSuccess, setResetSuccess] = useState(false);

  const onSuccessLogin = (response: LoginResponseType) => {
    saveToken(response.accessToken, response.refreshToken);
    navigate('/');
  };

  const onSuccessForgetPassword = () => {
    setResetSuccess(true);
  };

  const toggleForm = () => {
    setShowedForm(prev => (prev === 'login' ? 'forgetPassword' : 'login'));
    setResetSuccess(false);
  };

  const isNotAdmin = new URLSearchParams(location.search).has('notAdmin');

  if (isNotAdmin) {
    return (
      <>
        <div className="flex flex-col items-center gap-2 text-center mt-4 border-b pb-5">
          <h1 className="text-2xl font-bold text-red-600">{t('authentification.accesDenied')}</h1>
          <p className="text-sm text-gray-700">{t('authentification.reservedPlateforme')}</p>
          <p className="text-sm text-gray-700">{t('authentification.contactAdmin')}</p>
        </div>
        <a href="/login" className="mx-auto flex text-sm mt-5 underline-offset-4 hover:underline justify-center">
          {t('authentification.retryLogin')}
        </a>
      </>
    );
  }

  return (
    <>
      {showedForm === 'login' ? (
        <LoginForm onSuccess={onSuccessLogin} />
      ) : (
        <>
          {!resetSuccess && <ForgetPasswordForm onSuccess={onSuccessForgetPassword} />}
          {resetSuccess && (
            <div className="flex flex-col items-center gap-2 text-center mt-4 border-b pb-10">
              <h1 className="text-2xl font-bold">{t('authentification.forgotPassword')}</h1>
              <p className="text-balance text-sm">{t('authentification.emailConfirmation')}</p>
            </div>
          )}
        </>
      )}
      <button onClick={toggleForm} className="mx-auto flex text-sm mt-5 underline-offset-4 hover:underline">
        {showedForm === 'login' ? t('authentification.forgotPassword') : t('authentification.backToLogin')}
      </button>
    </>
  );
};
