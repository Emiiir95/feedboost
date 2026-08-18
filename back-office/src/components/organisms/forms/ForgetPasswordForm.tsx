import { t } from 'i18next';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { useResetPasswordMutation } from '@/api/hooks/useAuth';
import { ResetPasswordResponseType } from '@/api/lib/auth';
import { Button } from '@/components/shadcn/button';
import { Input } from '@/components/shadcn/input';
import { Label } from '@/components/shadcn/label';

interface ForgetPasswordFormData {
  email: string;
}

type ForgetPasswordFormProps = {
  onSuccess: (response: ResetPasswordResponseType) => void;
};

export function ForgetPasswordForm({ onSuccess }: ForgetPasswordFormProps) {
  const { register, handleSubmit } = useForm<ForgetPasswordFormData>();

  const { mutate: resetPassword, isPending } = useResetPasswordMutation({
    onSuccess: response => {
      toast.success(t('authentification.emailSent'));
      onSuccess(response);
    },
  });

  const onSubmit = (data: ForgetPasswordFormData) => {
    resetPassword({ email: data.email });
  };

  return (
    // eslint-disable-next-line no-restricted-syntax
    <form className="flex flex-col gap-6" onSubmit={handleSubmit(onSubmit)}>
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-2xl font-bold">{t('authentification.forgotPassword')}</h1>
        <p className="text-balance text-sm text-muted-foreground">{t('authentification.enterEmail')}</p>
      </div>
      <div className="grid gap-6">
        <div className="grid gap-2">
          <Label htmlFor="email">{t('authentification.email')}</Label>
          <Input id="email" type="email" placeholder="hitaf@feedboost.com" required {...register('email')} />
        </div>

        <Button type="submit" className="w-full" disabled={isPending}>
          {isPending ? t('authentification.sendingEmail') : t('authentification.resetButtonLabel')}
        </Button>
      </div>
    </form>
  );
}
