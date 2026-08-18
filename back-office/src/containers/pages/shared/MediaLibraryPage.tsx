import { useTranslation } from 'react-i18next';

import { useGetAllMedias, useDeleteMedia, useUploadMedia } from '@/api/hooks/useMediaLibrary';
import { AddImageButton } from '@/components/molecules/MediaLibrary/AddImageButton';
import { MediaLibrary } from '@/components/molecules/MediaLibrary/MediaLibrary';
import { DashboardPageLayout } from '@/components/templates/DashboardPageLayout';

export const MediaLibraryPage = () => {
  const { t } = useTranslation();
  const { data: pictures } = useGetAllMedias();

  const deleteMedia = useDeleteMedia();
  const uploadMedia = useUploadMedia();

  const handleUploadRequest = (file: File) => {
    uploadMedia.mutate(file);
  };

  const handleDeleteRequest = (mediaId: string) => {
    deleteMedia.mutate(mediaId);
  };

  return (
    <DashboardPageLayout
      title={t('mediaLibrary.title')}
      topActions={[
        <AddImageButton key="add-image" onUploadRequest={handleUploadRequest} isUploading={uploadMedia.isPending} />,
      ]}
    >
      <MediaLibrary
        images={pictures?.pictures ?? []}
        onDeleteRequest={handleDeleteRequest}
        isDeleting={deleteMedia.isPending}
      />
    </DashboardPageLayout>
  );
};
