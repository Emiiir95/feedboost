import { useTranslation } from 'next-i18next';
import { z } from 'zod';
import { SnowForm } from '@snowpact/snowform';
import { useMailSend } from '@/api/hooks/useMailApi';
import { Alert, AlertDescription } from '@/components/shadcn/alert';
import { CheckCircle, AlertCircle } from 'lucide-react';

const contactSchema = z.object({
  name: z.string().trim().min(1),
  phone: z.string().trim().min(1),
  email: z.string().trim().email().min(1),
  message: z.string().trim().min(1),
});

export const ContactForm = () => {
  const { t } = useTranslation();
  const { mutateAsync: sendMail, isSuccess, isError, reset } = useMailSend();

  return (
    <div className="bg-sand-50 rounded-2xl p-6 md:p-10">
      {isSuccess && (
        <Alert variant="success" className="mb-6">
          <CheckCircle className="h-4 w-4" />
          <AlertDescription>{t('contactPage.successMessage.messageReceived')}</AlertDescription>
        </Alert>
      )}

      {isError && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{t('contactPage.errorMessage.error')}</AlertDescription>
        </Alert>
      )}

      <h2 className="text-2xl font-semibold text-primary text-center mb-8">{t('contactPage.form.title')}</h2>

      <SnowForm
        schema={contactSchema}
        onSubmit={async values => {
          reset();
          await sendMail({
            fromEmail: values.email,
            fromName: values.name,
            message: `${values.message}\n\nPhone: ${values.phone}`,
            phone: values.phone,
          });
        }}
        overrides={{
          phone: { type: 'tel' },
        }}
      />
    </div>
  );
};
