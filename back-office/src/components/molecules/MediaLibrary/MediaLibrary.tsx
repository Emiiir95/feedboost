import clsx from 'clsx';
import { useTranslation } from 'react-i18next';

import { ALLOWED_TYPES } from './AddImageButton';
import { OneImage } from './OneImage';

import { MediaItem } from '@/api/definitions';

interface MediaLibraryProps {
  images: MediaItem[];
  showDeleteButton?: boolean;
  selected?: string[];
  onSelect?: (image: MediaItem) => void;
  onDeleteRequest?: (mediaId: string) => void;
  isDeleting?: boolean;
}

export function MediaLibrary({
  images,
  showDeleteButton = true,
  selected = [],
  onSelect,
  onDeleteRequest,
  isDeleting = false,
}: MediaLibraryProps) {
  const { t } = useTranslation();

  const isSelected = (image: MediaItem) => selected.includes(image.url);

  return (
    <>
      <div className="flex justify-between w-full gap-5 mb-4">
        <span className="flex gap-1">
          <p>{t('mediaLibrary.images')} :</p>
          <p>
            {images.length} {t('mediaLibrary.imagesAvailable')}
          </p>
        </span>
        <span className="text-xs">
          <div className="justify-end flex items-center gap-1.5">
            {t('mediaLibrary.acceptedFileTypes')} :
            <div className="text-gray-500">{ALLOWED_TYPES.split(',').join(' ')}</div>
          </div>
          <div className="justify-end flex items-center gap-1.5">
            {t('mediaLibrary.maxFileSize')} : <div className="text-gray-500">10 MB</div>
          </div>
        </span>
      </div>

      <div className="flex flex-wrap gap-3 w-full self-start justify-left rounded-md border border-gray-200 bg-gray-50 p-4">
        {images.map(image => {
          const selectedClass = isSelected(image) ? 'ring-2 ring-blue-500 opacity-80' : 'opacity-100';

          return (
            <OneImage
              key={image.id}
              image={image}
              className={clsx('transition-all duration-150', selectedClass)}
              showDeleteButton={showDeleteButton}
              onClick={onSelect ? () => onSelect(image) : undefined}
              onDeleteRequest={onDeleteRequest}
              isDeleting={isDeleting}
            />
          );
        })}
      </div>
    </>
  );
}
