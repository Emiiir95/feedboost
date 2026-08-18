/**
 * Confirm Dialog
 *
 * Usage:
 * ```typescript
 * // Simple message with buttons
 * if (await confirm({ title: 'Delete?', message: 'This cannot be undone.', destructive: true })) {
 *   await deleteItem();
 * }
 *
 * // Custom content (you handle buttons with closeDialog/confirmDialog)
 * await confirm({ title: 'Edit', content: <MyForm onSuccess={closeDialog} /> });
 * ```
 */

import { X } from 'lucide-react';
import { ReactNode, useCallback, useEffect, useRef, useState } from 'react';

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/shadcn/alert-dialog';
import { Button } from '@/components/shadcn/button';
import { Separator } from '@/components/shadcn/separator';

// =============================================================================
// Types
// =============================================================================

export interface ConfirmOptions {
  title: string;
  subtitle?: string;
  /** Message with default confirm/cancel buttons */
  message?: ReactNode;
  /** Custom content - you handle buttons with closeDialog()/confirmDialog() */
  content?: ReactNode;
  /** Red confirm button (only with message) */
  destructive?: boolean;
  /** Custom confirm button text (only with message) */
  confirmText?: string;
  /** Custom cancel button text (only with message) */
  cancelText?: string;
  /** Hide default buttons (when content handles its own buttons) */
  withoutButtons?: boolean;
}

interface ContextValue {
  open: (options: ConfirmOptions) => Promise<boolean>;
  close: () => void;
  confirmAction: () => void;
}

// =============================================================================
// Global Reference
// =============================================================================

let globalContext: ContextValue | null = null;

// =============================================================================
// Provider
// =============================================================================

export function ConfirmDialogProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ isOpen: boolean; options: ConfirmOptions | null }>({
    isOpen: false,
    options: null,
  });
  const resolveRef = useRef<((value: boolean) => void) | null>(null);

  const close = useCallback(() => {
    setState({ isOpen: false, options: null });
    resolveRef.current?.(false);
    resolveRef.current = null;
  }, []);

  const confirmAction = useCallback(() => {
    setState({ isOpen: false, options: null });
    resolveRef.current?.(true);
    resolveRef.current = null;
  }, []);

  const open = useCallback((options: ConfirmOptions): Promise<boolean> => {
    return new Promise(resolve => {
      setState({ isOpen: true, options });
      resolveRef.current = resolve;
    });
  }, []);

  // Set global reference
  useEffect(() => {
    globalContext = { open, close, confirmAction };
    return () => {
      globalContext = null;
    };
  }, [open, close, confirmAction]);

  const { isOpen, options } = state;

  return (
    <>
      {children}
      <AlertDialog open={isOpen} onOpenChange={open => !open && close()}>
        <AlertDialogContent className="p-6">
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-4 top-4 shadow-none bg-transparent"
            aria-label="Close"
            onClick={close}
          >
            <X className="h-4 w-4" />
          </Button>
          <AlertDialogHeader>
            <AlertDialogTitle>{options?.title}</AlertDialogTitle>
            {options?.subtitle && (
              <p className="text-sm text-muted-foreground whitespace-pre-line">{options.subtitle}</p>
            )}
          </AlertDialogHeader>
          <Separator className="mb-2" />
          <AlertDialogDescription asChild>
            <div className="flex flex-col gap-4">
              {options?.content ?? <div>{options?.message}</div>}
              {!options?.withoutButtons && (
                <div className="flex justify-end gap-2 pt-2">
                  <Button variant="outline" onClick={close}>
                    {options?.cancelText ?? 'Annuler'}
                  </Button>
                  <Button variant={options?.destructive ? 'destructive' : 'default'} onClick={confirmAction}>
                    {options?.confirmText ?? 'Confirmer'}
                  </Button>
                </div>
              )}
            </div>
          </AlertDialogDescription>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

// =============================================================================
// Public API
// =============================================================================

/** Open a confirm dialog */
export function confirm(options: ConfirmOptions): Promise<boolean> {
  if (!globalContext) {
    console.warn('ConfirmDialogProvider not mounted');
    const fallback = typeof options.message === 'string' ? options.message : options.title;
    return Promise.resolve(window.confirm(fallback));
  }
  return globalContext.open(options);
}

/** Close dialog and resolve with false */
export function closeDialog(): void {
  globalContext?.close();
}

/** Close dialog and resolve with true */
export function confirmDialog(): void {
  globalContext?.confirmAction();
}
