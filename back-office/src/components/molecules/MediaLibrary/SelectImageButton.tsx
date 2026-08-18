import clsx from 'clsx';
import { ChevronDown, ChevronUp, Image, Trash } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AddImageButton } from './AddImageButton';
import { MediaLibrary } from './MediaLibrary';

import { useGetAllMedias, useUploadMedia } from '@/api/hooks/useMediaLibrary';
import { Button } from '@/components/shadcn/button';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerClose,
} from '@/components/shadcn/drawer';

interface SelectImageButtonProps {
  onSelected?: (value: string | string[]) => void;
  defaultValue?: string[];
  maxSelection?: number;
  deletable?: boolean;
}
export function SelectImageButton({
  onSelected,
  defaultValue = [],
  maxSelection = 1,
  deletable = true,
}: SelectImageButtonProps) {
  const { t } = useTranslation();
  const { data: pictures } = useGetAllMedias();
  const { mutate: uploadImage, isPending: isUploading } = useUploadMedia();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedImages, setSelectedImages] = useState<string[]>(defaultValue);

  const handleSelect = (image: { url: string; filename: string }) => {
    if (selectedImages.includes(image.url)) return;

    let updated = [...selectedImages, image.url];
    if (updated.length > maxSelection) {
      updated = updated.slice(updated.length - maxSelection);
    }

    setSelectedImages(updated);
    onSelected?.(maxSelection <= 1 ? updated[0] : updated);
    setDrawerOpen(false);
  };

  const handleRemove = (urlToRemove: string) => {
    const updated = selectedImages.filter(url => url !== urlToRemove);
    setSelectedImages(updated);
    onSelected?.(maxSelection <= 1 ? updated[0] : updated);
  };

  useEffect(() => {
    setSelectedImages(defaultValue ?? []);
  }, [defaultValue]);

  const moveImage = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= selectedImages.length) return;
    const updated = [...selectedImages];
    const [moved] = updated.splice(fromIndex, 1);
    updated.splice(toIndex, 0, moved);
    setSelectedImages(updated);
    onSelected?.(maxSelection <= 1 ? updated[0] : updated);
  };

  const thereIsMoreThanOneImageAndNothingSelected = selectedImages.length > 1 && maxSelection > 1;
  const limitToSelectReached = selectedImages.length >= maxSelection;

  return (
    <>
      <div className="flex flex-col gap-4">
        {selectedImages.length > 0 ? (
          selectedImages.map((url, index) => (
            <div key={url} className="flex items-center gap-5 w-full justify-between">
              <a href={url} target="_blank">
                <img src={url} alt="selected image" className="w-full max-w-20 h-20 object-cover rounded-md" />
              </a>
              <div className="flex flex-col truncate w-full max-w-xs">
                <p className="text-sm truncate">{url.split('/').pop() || 'Image'}</p>
                <a href={url} target="_blank" className="text-xs text-muted-foreground hover:underline truncate">
                  {url}
                </a>
              </div>

              <span className="flex items-center gap-2 pl-5">
                {thereIsMoreThanOneImageAndNothingSelected && (
                  <div className="flex flex-col items-center gap-1">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => moveImage(index, index - 1)}
                      disabled={index === 0}
                    >
                      <ChevronUp />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => moveImage(index, index + 1)}
                      disabled={index === selectedImages.length - 1}
                    >
                      <ChevronDown />
                    </Button>
                  </div>
                )}

                {deletable && (
                  <Button type="button" variant="outline" size="icon" onClick={() => handleRemove(url)}>
                    <Trash className="w-4 h-4" />
                  </Button>
                )}
              </span>
            </div>
          ))
        ) : (
          <p className="text-sm text-muted-foreground">{t('mediaLibrary.noImageSelected')}</p>
        )}

        {!limitToSelectReached && (
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className={clsx(
              'min-w-fit max-w-full items-center justify-center rounded-md bg-gray-200 px-3 py-1.5 text-xs transition-colors hover:bg-gray-300'
            )}
          >
            <Image className="mr-2 inline h-4 w-4" />
            {t('mediaLibrary.openMediaLibrary')}
          </button>
        )}
      </div>

      <Drawer open={drawerOpen} onOpenChange={setDrawerOpen} direction="bottom">
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>{t('mediaLibrary.title')}</DrawerTitle>
            <DrawerDescription>{t('mediaLibrary.description')}</DrawerDescription>
          </DrawerHeader>

          <div className="h-full overflow-y-auto px-4 pb-18">
            <MediaLibrary images={pictures?.pictures ?? []} onSelect={handleSelect} selected={selectedImages} />
            <span className="absolute bottom-5 left-0 right-0">
              <AddImageButton onUploadRequest={uploadImage} isUploading={isUploading} />
            </span>
          </div>

          <DrawerClose />
        </DrawerContent>
      </Drawer>
    </>
  );
}
