import { UserPlus } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AdminTable } from '@/components/organisms/dataTables/AdminTable';
import { InvitationTable } from '@/components/organisms/dataTables/InvitationTable';
import { InvitationForm } from '@/components/organisms/forms/InvitationForm';
import { UserForm } from '@/components/organisms/forms/UserForm';
import { Button } from '@/components/shadcn/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/shadcn/tabs';
import { DashboardPageLayout } from '@/components/templates/DashboardPageLayout';
import { useSideView } from '@/hooks/useSideView';

type TabValue = 'admins' | 'invitations';

export const AdminListPage = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<TabValue>('admins');

  const [sideViewState, sideViewActions] = useSideView<'update-user' | 'create-invitation', { id?: string }>();

  const renderSideView = () => {
    if (!sideViewState.display) return null;

    if (sideViewState.display === 'update-user' && sideViewState.params?.id) {
      return <UserForm userId={sideViewState.params.id} onSubmitSuccess={sideViewActions.closeRequest} />;
    }

    if (sideViewState.display === 'create-invitation') {
      return <InvitationForm onSuccess={sideViewActions.closeRequest} />;
    }

    return null;
  };

  return (
    <DashboardPageLayout
      title={t('admin.title')}
      topActions={[
        <Button
          key="invite"
          onClick={() => sideViewActions.openRequest('create-invitation', t('admin.inviteAdmin'))}
          variant="outline"
        >
          <UserPlus className="mr-2 h-4 w-4" />
          {t('admin.inviteAdmin')}
        </Button>,
      ]}
      sideViewTitle={sideViewState.title ?? ''}
      sideView={renderSideView()}
      onCloseSideView={sideViewActions.closeRequest}
    >
      <Tabs value={activeTab} onValueChange={value => setActiveTab(value as TabValue)}>
        <div className="flex justify-end">
          <TabsList>
            <TabsTrigger value="admins">{t('admin.adminUsers')}</TabsTrigger>
            <TabsTrigger value="invitations">{t('admin.pendingInvitations')}</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="admins">
          <AdminTable
            onEditClick={item =>
              sideViewActions.openRequest('update-user', t('user.edit'), {
                id: item.id,
              })
            }
            activeRowId={sideViewState.display === 'update-user' ? sideViewState.params?.id : undefined}
          />
        </TabsContent>

        <TabsContent value="invitations">
          <InvitationTable />
        </TabsContent>
      </Tabs>
    </DashboardPageLayout>
  );
};
