import BulletList from '@tiptap/extension-bullet-list';
import Heading from '@tiptap/extension-heading';
import Link from '@tiptap/extension-link';
import ListItem from '@tiptap/extension-list-item';
import { useEditor, EditorContent, Extension } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Bold, Italic, Heading1, Heading2, Heading3, Heading4, Type } from 'lucide-react';
import { useEffect, useState, useCallback } from 'react';

import { HeadingMenu } from './HeadingMenu';
import { LinkMenu } from './LinkMenu';
import { ListMenu } from './ListMenu';

import { Toggle } from '@/components/shadcn/toggle';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/shadcn/tooltip';
import { cn } from '@/utils/common';

// Styles pour les titres et autres éléments de l'éditeur
import './tiptap-styles.css';

// Extension simple pour transformer les <br> en nouveaux paragraphes
const ParagraphBreak = Extension.create({
  name: 'paragraphBreak',

  addKeyboardShortcuts() {
    return {
      Enter: ({ editor }) => {
        // Ne pas modifier les listes et les titres
        if (editor.isActive('bulletList') || editor.isActive('heading') || editor.isActive('listItem')) {
          return false;
        }

        // Insérer un nouveau paragraphe au lieu d'un <br>
        editor.chain().focus().insertContent('<p></p>').run();
        return true;
      },
    };
  },
});

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
  placeholder?: string;
  disabled?: boolean;
}

export function RichTextEditor({
  value,
  onChange,
  className,
  placeholder = 'Type your text here...',
  disabled = false,
}: RichTextEditorProps) {
  const [headingDropdownOpen, setHeadingDropdownOpen] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: false,
        codeBlock: false,
        horizontalRule: false,
        blockquote: false,
        bulletList: false,
        listItem: false,
        hardBreak: false, // Désactiver les sauts de ligne durs
      }),
      ParagraphBreak, // Notre extension pour les paragraphes
      Heading,
      BulletList.configure({
        HTMLAttributes: {
          class: 'list-disc pl-5',
        },
      }),
      ListItem,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-primary underline underline-offset-2',
        },
      }),
    ],
    editorProps: {
      attributes: {
        class: 'focus:outline-none min-h-[120px] prose prose-sm max-w-none tiptap-editor',
        placeholder,
      },
    },
    content: value,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editable: !disabled,
  });

  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value);
    }
  }, [editor, value]);

  const getActiveHeadingLevel = useCallback(() => {
    if (!editor) return null;

    if (editor.isActive('heading', { level: 1 })) return 1;
    if (editor.isActive('heading', { level: 2 })) return 2;
    if (editor.isActive('heading', { level: 3 })) return 3;
    if (editor.isActive('heading', { level: 4 })) return 4;

    return null;
  }, [editor]);

  const activeHeadingLevel = getActiveHeadingLevel();

  const getHeadingButtonContent = useCallback(() => {
    const level = activeHeadingLevel;

    switch (level) {
      case 1:
        return { text: 'H1', icon: <Heading1 className="h-4 w-4 mr-1" /> };
      case 2:
        return { text: 'H2', icon: <Heading2 className="h-4 w-4 mr-1" /> };
      case 3:
        return { text: 'H3', icon: <Heading3 className="h-4 w-4 mr-1" /> };
      case 4:
        return { text: 'H4', icon: <Heading4 className="h-4 w-4 mr-1" /> };
      default:
        return { text: 'Heading', icon: <Type className="h-4 w-4 mr-1" /> };
    }
  }, [activeHeadingLevel]);

  const { text: headingText, icon: headingIcon } = getHeadingButtonContent();

  if (!editor) return null;

  return (
    <div className={cn('rounded-md border border-input bg-transparent', className)}>
      <div className="flex flex-wrap items-center gap-1 border-b border-input p-1">
        <HeadingMenu
          editor={editor}
          onChange={onChange}
          headingDropdownOpen={headingDropdownOpen}
          onHeadingDropdownOpenChange={setHeadingDropdownOpen}
          activeHeadingLevel={activeHeadingLevel}
          headingIcon={headingIcon}
          headingText={headingText}
        />

        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Toggle
                size="sm"
                className="h-8 px-2 gap-1 font-normal"
                pressed={editor.isActive('bold')}
                onClick={() => editor.chain().focus().toggleBold().run()}
              >
                <Bold className="h-4 w-4" />
              </Toggle>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p className="text-xs">Gras</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Toggle
                size="sm"
                className="h-8 px-2 gap-1 font-normal"
                pressed={editor.isActive('italic')}
                onClick={() => editor.chain().focus().toggleItalic().run()}
              >
                <Italic className="h-4 w-4" />
              </Toggle>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p className="text-xs">Italique</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <ListMenu editor={editor} />

        <LinkMenu editor={editor} />
      </div>
      <EditorContent editor={editor} className="p-3" />
    </div>
  );
}
