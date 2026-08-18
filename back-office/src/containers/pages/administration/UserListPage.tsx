import { useTranslation } from 'react-i18next';

import { UserTable } from '@/components/organisms/dataTables/UserTable';
import { UserForm } from '@/components/organisms/forms/UserForm';
import { DashboardPageLayout } from '@/components/templates/DashboardPageLayout';
import { useSideView } from '@/hooks/useSideView';

export const UserListPage = () => {
  const { t } = useTranslation();

  const [sideViewState, sideViewActions] = useSideView<'update-user', { id: string }>();

  const renderSideView = () => {
    if (!sideViewState.display) return null;

    if (sideViewState.display === 'update-user' && sideViewState.params?.id) {
      return <UserForm userId={sideViewState.params.id} onSubmitSuccess={sideViewActions.closeRequest} />;
    }

    return null;
  };

  return (
    <DashboardPageLayout
      title={t('user.title')}
      sideViewTitle={sideViewState.title ?? ''}
      sideView={renderSideView()}
      onCloseSideView={sideViewActions.closeRequest}
    >
      <UserTable
        onEditClick={item =>
          sideViewActions.openRequest('update-user', t('user.edit'), {
            id: item.id,
          })
        }
        activeRowId={sideViewState.params?.id}
      />
    </DashboardPageLayout>
  );
};
