import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { EDITABLE_PAGES_DEFAULT, EDITABLE_PAGES_DEFAULT_SCHEMA } from './config-default';

import { PageEditorTable } from '@/components/organisms/dataTables/PageEditorTable';
import { PageEditorForm } from '@/components/organisms/forms/PageEditorForm';
import { DashboardPageLayout } from '@/components/templates/DashboardPageLayout';
import { useSideView } from '@/hooks/useSideView';

type SideViewParams = { page: string; lang: string };

export const PageEditorPage = () => {
  const { t } = useTranslation();

  const [sideViewState, sideViewActions] = useSideView<'update', SideViewParams>();

  const handleUpdateSuccess = () => {
    sideViewActions.closeRequest();
    toast.success(t('toast.successUpdate'));
  };

  const editablePageSchema = sideViewState.params?.page
    ? EDITABLE_PAGES_DEFAULT_SCHEMA[sideViewState.params.page]
    : null;

  return (
    <DashboardPageLayout
      title={t('editorPage.title')}
      sideViewTitle={sideViewState.title ?? ''}
      sideView={
        sideViewState.display &&
        sideViewState.params &&
        editablePageSchema && (
          <PageEditorForm
            schema={editablePageSchema.schema}
            overrides={editablePageSchema.overrides}
            onSubmitSuccess={handleUpdateSuccess}
            updateParams={sideViewState.params}
          />
        )
      }
      onCloseSideView={sideViewActions.closeRequest}
    >
      <PageEditorTable
        data={EDITABLE_PAGES_DEFAULT}
        onEditClick={item =>
          sideViewActions.openRequest('update', t('editorPage.edit'), {
            page: item.page,
            lang: item.lang,
          })
        }
      />
    </DashboardPageLayout>
  );
};
