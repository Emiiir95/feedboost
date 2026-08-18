import React from 'react';
import { useTranslation } from 'react-i18next';
import { ZodPublicAuthLoginBody } from '@packages/sdk/src/zod/public/public';

import { SnowNativeForm } from '@/components/nuclei/SnowNativeForm';
import { PublicApi } from '@/configs/api';
import { useAuthStore } from '@/store/authStore';

export const LoginForm = () => {
  const { t } = useTranslation();
  const login = useAuthStore((state) => state.login);

  return (
    <SnowNativeForm
      schema={ZodPublicAuthLoginBody}
      overrides={{
        email: { placeholder: t('login.emailPlaceholder') },
        password: { type: 'password', placeholder: t('login.passwordPlaceholder') },
      }}
      onSubmit={async (values) => {
        const { data } = await PublicApi.publicAuthLogin(values);
        return data;
      }}
      onSuccess={async ({ accessToken, refreshToken }) => {
        await login(accessToken, refreshToken);
      }}
      submitLabel={t('login.submit')}
    />
  );
};

