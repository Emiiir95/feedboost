import { Editor } from '@tiptap/react';
import { Heading1, Heading2, Heading3, Heading4, Type, Info } from 'lucide-react';

import { Button } from '@/components/shadcn/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/shadcn/dropdown-menu';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/shadcn/tooltip';
import { cn } from '@/utils/common';

export interface HeadingMenuProps {
  editor: Editor;
  onChange: (html: string) => void;
  headingDropdownOpen: boolean;
  onHeadingDropdownOpenChange: (open: boolean) => void;
  activeHeadingLevel: 1 | 2 | 3 | 4 | null;
  headingIcon: React.ReactNode;
  headingText: string;
}

export const HeadingMenu = ({
  editor,
  onChange,
  headingDropdownOpen,
  onHeadingDropdownOpenChange,
  activeHeadingLevel,
  headingIcon,
  headingText,
}: HeadingMenuProps) => {
  if (!editor) return null;

  const handleHeadingChange = (level: 1 | 2 | 3 | 4 | null) => {
    if (editor.state.selection.empty === false) {
      // Récupérer la position de début et de fin de la sélection
      const { from, to } = editor.state.selection;

      // Obtenir tous les nœuds de la sélection
      let hasTransformed = false;

      // On va itérer à travers les nœuds pour gérer chaque paragraphe individuellement
      editor.state.doc.nodesBetween(from, to, (node, pos) => {
        // Si c'est un paragraphe, on le convertit en titre ou vice versa
        if (node.type.name === 'paragraph' || node.type.name === 'heading') {
          // La position réelle de fin de ce nœud
          const endPos = pos + node.nodeSize;

          // Ne traiter que si le nœud est entièrement dans la sélection
          if (pos >= from && endPos <= to) {
            hasTransformed = true;

            // Appliquer la transformation appropriée
            if (level === null) {
              // Convertir en paragraphe
              editor.chain().focus().setNodeSelection(pos).setParagraph().run();
            } else {
              // Convertir en titre du niveau spécifié
              editor.chain().focus().setNodeSelection(pos).setHeading({ level }).run();
            }
          }
        }
        return true; // Continuer la traversée
      });

      // Si aucune transformation n'a été appliquée (ex: sélection de texte dans un seul paragraphe)
      if (!hasTransformed) {
        if (level === null) {
          editor.chain().focus().setParagraph().run();
        } else {
          editor.chain().focus().setHeading({ level }).run();
        }
      }
    } else {
      // Si aucun texte n'est sélectionné, on applique le style au bloc actuel
      if (level === null) {
        editor.chain().focus().setParagraph().run();
      } else {
        editor.chain().focus().setHeading({ level }).run();
      }
    }

    setTimeout(() => {
      onChange(editor.getHTML());
    }, 10);

    onHeadingDropdownOpenChange(false);
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <DropdownMenu open={headingDropdownOpen} onOpenChange={onHeadingDropdownOpenChange}>
          <TooltipTrigger asChild>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className={cn('h-8 px-2 gap-1 font-normal', activeHeadingLevel && 'bg-accent text-accent-foreground')}
              >
                {headingIcon}
                {headingText}
              </Button>
            </DropdownMenuTrigger>
          </TooltipTrigger>
          <DropdownMenuContent align="start" onCloseAutoFocus={e => e.preventDefault()}>
            <DropdownMenuItem
              className={cn('flex items-center gap-1', activeHeadingLevel === 1 && 'bg-accent text-accent-foreground')}
              onSelect={() => handleHeadingChange(1)}
            >
              <Heading1 className="h-4 w-4" />
              <span>Heading 1</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              className={cn('flex items-center gap-1', activeHeadingLevel === 2 && 'bg-accent text-accent-foreground')}
              onSelect={() => handleHeadingChange(2)}
            >
              <Heading2 className="h-4 w-4" />
              <span>Heading 2</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              className={cn('flex items-center gap-1', activeHeadingLevel === 3 && 'bg-accent text-accent-foreground')}
              onSelect={() => handleHeadingChange(3)}
            >
              <Heading3 className="h-4 w-4" />
              <span>Heading 3</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              className={cn('flex items-center gap-1', activeHeadingLevel === 4 && 'bg-accent text-accent-foreground')}
              onSelect={() => handleHeadingChange(4)}
            >
              <Heading4 className="h-4 w-4" />
              <span>Heading 4</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="flex items-center gap-1" onSelect={() => handleHeadingChange(null)}>
              <Type className="h-4 w-4" />
              <span>Normal Text</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <div className="flex items-center gap-1 text-xs text-muted-foreground px-2 py-1.5">
              <Info className="h-3 w-3" />
              <span>
                Pour appliquer un titre :
                <br />- Sans sélection : affecte le texte que vous allez écrire
                <br />- Avec sélection : chaque paragraphe devient un titre séparé
              </span>
            </div>
          </DropdownMenuContent>
          <TooltipContent side="bottom">
            <p className="text-xs">Choisir un style de titre</p>
          </TooltipContent>
        </DropdownMenu>
      </Tooltip>
    </TooltipProvider>
  );
};
