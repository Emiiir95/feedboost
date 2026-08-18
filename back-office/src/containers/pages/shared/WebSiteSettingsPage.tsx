import { useQueryClient } from '@tanstack/react-query';
import { t } from 'i18next';
import { AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';

import { WebsiteSettingsForm } from '@/components/organisms/forms/WebsiteSettingsForm';
import { Alert, AlertDescription } from '@/components/shadcn/alert';
import { DashboardPageLayout } from '@/components/templates/DashboardPageLayout';

export const WebSiteSettingsPage = () => {
  const queryClient = useQueryClient();

  const handleUpdateSuccess = () => {
    toast.success(t('toast.successUpdate'));
    queryClient.invalidateQueries({ queryKey: ['editorial', 'website_information', 'zz'] });
  };

  return (
    <DashboardPageLayout title={t('websiteSettings.title')} className="max-w-2xl mx-auto">
      <Alert variant="warning" className="mb-4">
        <AlertTriangle />
        <AlertDescription>{t('websiteSettings.deploymentWarning')}</AlertDescription>
      </Alert>
      <WebsiteSettingsForm onSubmitSuccess={handleUpdateSuccess} />
    </DashboardPageLayout>
  );
};
