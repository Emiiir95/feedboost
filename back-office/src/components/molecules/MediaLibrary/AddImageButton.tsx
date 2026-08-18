import { ImagePlus } from 'lucide-react';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/shadcn/button';

export const ALLOWED_TYPES = '.png,.jpg,.jpeg,.heic,.avif,.gif,.webp';
interface AddImageButtonProps {
  onUploadRequest: (file: File) => void;
  isUploading: boolean;
}

export function AddImageButton({ onUploadRequest, isUploading }: AddImageButtonProps) {
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const openFileDialog = () => fileInputRef.current?.click();

  const handleFileSelected = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    onUploadRequest(file);
    event.target.value = '';
  };

  return (
    <>
      <input ref={fileInputRef} type="file" accept={ALLOWED_TYPES} className="hidden" onChange={handleFileSelected} />
      <Button type="button" onClick={openFileDialog} variant="outline" className="mx-auto flex" disabled={isUploading}>
        <ImagePlus className="inline mr-2 h-4 w-4" />
        {isUploading ? t('mediaLibrary.uploading') : t('mediaLibrary.add')}
      </Button>
    </>
  );
}
