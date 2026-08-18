import { ReactNode, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { confirm } from '@/components/molecules/ConfirmDialog';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/shadcn/sheet';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/utils/common';

interface SideViewProps {
  children: ReactNode;
  onClose: () => void;
  title?: string;
  size?: 'sm' | 'md';
}

export const SideView = ({ children, onClose, title, size = 'sm' }: SideViewProps) => {
  const { t } = useTranslation();
  const [hasInteracted, setHasInteracted] = useState(false);
  const isMobile = useIsMobile();

  // Détecte le premier clic ou interaction clavier dans l'aside
  const handleInteraction = () => {
    if (!hasInteracted) {
      setHasInteracted(true);
    }
  };

  const handleInteractOutside = async (event: Event) => {
    // Ignore si l'interaction vient d'un AlertDialog (ex: ConfirmDialog)
    const target = event.target as HTMLElement | null;
    if (target?.closest('[data-slot^="alert-dialog"]')) {
      return;
    }

    // Si pas d'interaction, ferme directement
    if (!hasInteracted) {
      onClose();
      return;
    }

    // Si interaction, demande confirmation
    event.preventDefault();

    const confirmed = await confirm({
      title: t('common.confirmAsideClose', { defaultValue: 'Are you sure you want to close this view?' }),
      message: t('common.confirmAsideCloseContent', { defaultValue: 'Unsaved changes will be lost.' }),
      confirmText: t('common.close', { defaultValue: 'Close' }),
    });

    if (confirmed) {
      onClose();
    }
  };

  return (
    <Sheet open={true} onOpenChange={open => !open && onClose()}>
      <SheetContent
        side={isMobile ? 'bottom' : 'right'}
        className={cn(
          'overflow-y-auto rounded-xl',
          isMobile ? 'max-h-[90vh]' : size === 'sm' ? 'sm:max-w-[600px]' : 'sm:max-w-sm'
        )}
        onInteractOutside={handleInteractOutside}
        onEscapeKeyDown={e => {
          handleInteractOutside(e);
        }}
        onClick={handleInteraction}
        onKeyDown={handleInteraction}
      >
        <SheetHeader className="border-b px-4 py-4">
          <SheetTitle>{title}</SheetTitle>
        </SheetHeader>
        <div className="p-4">{children}</div>
      </SheetContent>
    </Sheet>
  );
};
