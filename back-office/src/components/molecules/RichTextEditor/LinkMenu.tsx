import { Editor } from '@tiptap/react';
import { t } from 'i18next';
import { LinkIcon } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/shadcn/button';
import { Input } from '@/components/shadcn/input';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/shadcn/popover';
import { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from '@/components/shadcn/tooltip';
import { cn } from '@/utils/common';

interface LinkMenuProps {
  editor: Editor;
}

export const LinkMenu = ({ editor }: LinkMenuProps) => {
  const [open, setOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');

  if (!editor) return null;

  const handleLinkClick = () => {
    // Si on a un lien actif, on récupère son URL
    if (editor.isActive('link')) {
      const attrs = editor.getAttributes('link');
      setLinkUrl(attrs.href || '');
    } else {
      setLinkUrl('');
    }
    setOpen(true);
  };

  const handleSaveLink = (e: React.FormEvent) => {
    e.preventDefault();

    // Si le champ est vide, on retire le lien
    if (!linkUrl) {
      editor.chain().focus().unsetLink().run();
      setOpen(false);
      return;
    }

    // Si on a sélectionné du texte, on applique le lien
    if (editor.state.selection.empty === false) {
      // On applique le lien au texte sélectionné
      editor.chain().focus().setLink({ href: linkUrl }).run();
    } else {
      // On insère un nouveau lien avec l'URL comme texte visible
      editor.chain().focus().insertContent(`<a href="${linkUrl}">${linkUrl}</a>`).run();
    }

    setOpen(false);
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <Popover open={open} onOpenChange={setOpen}>
          <TooltipTrigger asChild>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className={cn(
                  'h-8 px-2 gap-1 font-normal',
                  editor.isActive('link') && 'bg-accent text-accent-foreground'
                )}
                onClick={handleLinkClick}
              >
                <LinkIcon className="h-4 w-4" />
              </Button>
            </PopoverTrigger>
          </TooltipTrigger>
          <PopoverContent className="w-64" align="start" side="bottom">
            {/* eslint-disable-next-line no-restricted-syntax */}
            <form onSubmit={handleSaveLink} className="flex flex-col gap-2">
              <div>
                <Input
                  value={linkUrl}
                  onChange={e => setLinkUrl(e.target.value)}
                  placeholder="https://exemple.com"
                  className="w-full"
                  autoFocus
                />
              </div>
              <div className="flex justify-between">
                <Button type="button" variant="outline" size="sm" onClick={() => setOpen(false)}>
                  {t('common.cancel')}
                </Button>
                <Button type="button" size="sm" onClick={handleSaveLink}>
                  {t('common.save')}
                </Button>
              </div>
            </form>
          </PopoverContent>
          <TooltipContent side="bottom">
            <p className="text-xs">{t('common.addLink')}</p>
          </TooltipContent>
        </Popover>
      </Tooltip>
    </TooltipProvider>
  );
};
