import { X } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { MetaRow } from './MetaRow';

import { MediaItem } from '@/api/definitions';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/shadcn/alert-dialog';
import { Button } from '@/components/shadcn/button';
import { Separator } from '@/components/shadcn/separator';
import { cn } from '@/utils/common';
import { formatDate } from '@/utils/date';

interface OneImageProps {
  image: MediaItem;
  className?: string;
  showDeleteButton?: boolean;
  onClick?: () => void;
  onDeleteRequest?: (mediaId: string) => void;
  isDeleting?: boolean;
}

export function OneImage({
  image,
  className,
  showDeleteButton = true,
  onClick,
  onDeleteRequest,
  isDeleting = false,
}: OneImageProps) {
  const { t } = useTranslation();
  const createdAt = formatDate(image.createdAt);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleDelete = () => {
    if (onDeleteRequest) {
      onDeleteRequest(image.id);
      setIsDialogOpen(false);
    }
  };

  return (
    <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <AlertDialogTrigger asChild>
        <a
          onClick={onClick}
          className={cn(
            'cursor-pointer rounded-md transition-all duration-150 ease-in-out hover:contrast-150',
            className
          )}
        >
          <img
            src={image.url}
            alt={image.filename || 'Image'}
            draggable={false}
            width={160}
            height={160}
            className="aspect-square h-36 w-36 rounded-md object-cover outline outline-black/10"
          />
        </a>
      </AlertDialogTrigger>

      {!onClick && (
        <AlertDialogContent className="sm:max-w-5xl">
          <AlertDialogCancel asChild>
            <Button variant="ghost" size="icon" className="absolute right-4 top-4 bg-transparent shadow-none">
              <X className="h-4 w-4" />
            </Button>
          </AlertDialogCancel>

          <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
            <div className="flex flex-col items-center justify-center bg-muted/30 p-3">
              <img
                src={image.url}
                alt={image.filename || 'Image'}
                className="max-h-[65vh] w-full rounded-lg object-contain"
              />
            </div>

            <div className="flex flex-col p-8">
              <AlertDialogHeader>
                <AlertDialogTitle>
                  <p className="text-md w-80 flex-1 truncate">{image.filename}</p>
                </AlertDialogTitle>
                <AlertDialogDescription className="truncate">
                  <a
                    href={image.url}
                    target="_blank"
                    className="text-xs flex-1 truncate text-muted-foreground hover:underline"
                  >
                    {image.url}
                  </a>
                </AlertDialogDescription>
              </AlertDialogHeader>
              <Separator className="my-4" />
              <div className="space-y-2 text-sm">
                <MetaRow label={t('mediaLibrary.imageDetails.importation')} value={createdAt} />
                {image.mimeType && <MetaRow label={t('mediaLibrary.imageDetails.mimeType')} value={image.mimeType} />}
              </div>
              <div className="flex-1" />
              <AlertDialogFooter>
                <AlertDialogCancel asChild>
                  <Button variant="outline">{t('mediaLibrary.closeButton')}</Button>
                </AlertDialogCancel>

                {showDeleteButton && onDeleteRequest && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive" disabled={isDeleting}>
                        {isDeleting ? t('mediaLibrary.deleting') : t('mediaLibrary.deleteButton')}
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>{t('mediaLibrary.deleteConfirmation')}</AlertDialogTitle>
                        <AlertDialogDescription>{t('mediaLibrary.deleteDetails')}</AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel> {t('mediaLibrary.cancelButton')}</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDelete} disabled={isDeleting}>
                          {isDeleting ? t('mediaLibrary.deleting') : t('mediaLibrary.delete')}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}
              </AlertDialogFooter>
            </div>
          </div>
        </AlertDialogContent>
      )}
    </AlertDialog>
  );
}
