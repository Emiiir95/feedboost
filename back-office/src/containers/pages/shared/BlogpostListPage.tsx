import { useTranslation } from 'react-i18next';

import { BlogpostTable } from '@/components/organisms/dataTables/BlogpostTable';
import { BlogpostForm } from '@/components/organisms/forms/BlogpostForm';
import { Button } from '@/components/shadcn/button';
import { DashboardPageLayout } from '@/components/templates/DashboardPageLayout';
import { useSideView } from '@/hooks/useSideView';

export const BlogpostListPage = () => {
  const { t } = useTranslation();

  const [sideViewState, sideViewActions] = useSideView<'create' | 'update', { id: string }>();

  const handleCreateOrUpdateSuccess = () => {
    sideViewActions.closeRequest();
  };

  return (
    <DashboardPageLayout
      title={t('blogpost.title')}
      topActions={[
        <Button onClick={() => sideViewActions.openRequest('create', t('blogpost.add'))} variant="outline">
          {t('blogpost.add')}
        </Button>,
      ]}
      sideViewTitle={sideViewState.title ?? ''}
      sideView={
        sideViewState.display && (
          <BlogpostForm onSubmitSuccess={handleCreateOrUpdateSuccess} updateId={sideViewState.params?.id ?? null} />
        )
      }
      onCloseSideView={sideViewActions.closeRequest}
    >
      <BlogpostTable
        onEditClick={item => sideViewActions.openRequest('update', t('blogpost.edit'), { id: item.id })}
        activeRowId={sideViewState.params?.id}
      />
    </DashboardPageLayout>
  );
};
