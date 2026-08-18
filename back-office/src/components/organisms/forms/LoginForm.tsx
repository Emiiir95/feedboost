import { t } from 'i18next';
import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { useLoginMutation } from '@/api/hooks/useAuth';
import { LoginResponseType } from '@/api/lib/auth';
import { Button } from '@/components/shadcn/button';
import { Input } from '@/components/shadcn/input';
import { Label } from '@/components/shadcn/label';

interface LoginFormData {
  email: string;
  password: string;
}

type LoginFormProps = {
  onSuccess: (response: LoginResponseType) => void;
};

export function LoginForm({ onSuccess }: LoginFormProps) {
  const { register, handleSubmit } = useForm<LoginFormData>();
  const { mutate: login, isPending } = useLoginMutation({
    onSuccess,
  });

  const [showPassword, setShowPassword] = useState(false);

  const onSubmit = (data: LoginFormData) => {
    login({ email: data.email, password: data.password });
  };

  return (
    // eslint-disable-next-line no-restricted-syntax
    <form className="flex flex-col gap-6" onSubmit={handleSubmit(onSubmit)}>
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-2xl font-bold">{t('authentification.login')}</h1>
        <p className="text-balance text-sm text-muted-foreground">{t('authentification.enterIdentification')}</p>
      </div>
      <div className="grid gap-6">
        <div className="grid gap-2">
          <Label htmlFor="email">{t('authentification.email')}</Label>
          <Input id="email" type="email" placeholder="hitaf@feedboost.com" required {...register('email')} />
        </div>
        <div className="grid gap-2">
          <div className="flex items-center">
            <Label htmlFor="password">{t('authentification.password')}</Label>
          </div>
          <div className="relative">
            <Input id="password" type={showPassword ? 'text' : 'password'} required {...register('password')} />
            <button
              type="button"
              onClick={() => setShowPassword(prev => !prev)}
              className="absolute right-3 top-1/2 -translate-y-1/2"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>
        <Button type="submit" className="w-full" disabled={isPending}>
          {isPending ? t('authentification.connexion') : t('authentification.loginbuttonLabel')}
        </Button>
      </div>
    </form>
  );
}
