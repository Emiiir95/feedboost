import { Editor } from '@tiptap/react';
import { List } from 'lucide-react';

import { Toggle } from '@/components/shadcn/toggle';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/shadcn/tooltip';
import { cn } from '@/utils/common';

export interface ListMenuProps {
  editor: Editor;
}

export const ListMenu = ({ editor }: ListMenuProps) => {
  if (!editor) return null;

  const handleListToggle = () => {
    if (editor.state.selection.empty === false) {
      // Si nous sommes déjà dans une liste, on la désactive
      if (editor.isActive('bulletList')) {
        editor.chain().focus().toggleBulletList().run();
        return;
      }

      // Récupération du texte sélectionné
      const { from, to } = editor.state.selection;
      const selectedText = editor.state.doc.textBetween(from, to);

      // Diviser en lignes, que ce soit des retours à la ligne normaux ou shift+entrée (\n)
      // La regex capture tout type de retour à la ligne ou combinaison
      const lines = selectedText
        .split(/\r?\n|\r/)
        .map(line => line.trim())
        .filter(line => line.length > 0);

      // Si nous avons plusieurs lignes
      if (lines.length > 1) {
        // Construire manuellement une liste avec chaque ligne comme élément
        const listItems = lines.map(line => `<li>${line}</li>`).join('');

        // Supprimer la sélection et insérer notre liste personnalisée
        editor.chain().focus().deleteSelection().insertContent(`<ul>${listItems}</ul>`).run();
      } else {
        // Comportement normal pour une seule ligne
        editor.chain().focus().toggleBulletList().run();
      }
    } else {
      // Comportement normal quand rien n'est sélectionné
      editor.chain().focus().toggleBulletList().run();
    }
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Toggle
            size="sm"
            className={cn(
              'h-8 px-2 gap-1 font-normal',
              editor.isActive('bulletList') && 'bg-accent text-accent-foreground'
            )}
            pressed={editor.isActive('bulletList')}
            onClick={handleListToggle}
          >
            <List className="h-4 w-4" />
          </Toggle>
        </TooltipTrigger>
        <TooltipContent side="bottom">
          <p className="text-xs">
            Liste à puces
            <br />
            <span className="text-[10px] text-muted-foreground">Chaque ligne devient un élément de liste</span>
          </p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};
