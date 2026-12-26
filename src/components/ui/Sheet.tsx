import * as Dialog from '@radix-ui/react-dialog';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  /** Read out when the sheet opens. The visible header is up to the children. */
  description?: string;
  side?: 'right' | 'bottom' | 'full';
  children: ReactNode;
  className?: string;
}

const SIDE = {
  right: 'inset-y-0 right-0 h-full w-full max-w-[420px] data-[state=open]:animate-[sheet-right_.35s_var(--ease-soft)]',
  bottom: 'inset-x-0 bottom-0 max-h-[88dvh] w-full rounded-t-[20px] data-[state=open]:animate-[sheet-up_.35s_var(--ease-soft)]',
  full: 'inset-0 h-dvh w-full',
} as const;

/** Drawer / bottom sheet on Radix Dialog: focus is trapped inside and returns to the trigger on close. */
export function Sheet({ open, onOpenChange, title, description, side = 'right', children, className }: SheetProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-ink/40 dark:bg-night/75 data-[state=open]:animate-[fade-in_.2s_ease]" />
        <Dialog.Content className={cn('fixed z-[70] flex flex-col overflow-hidden bg-paper shadow-menu focus:outline-none', SIDE[side], className)}>
          <Dialog.Title className="sr-only">{title}</Dialog.Title>
          <Dialog.Description className="sr-only">{description ?? title}</Dialog.Description>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export const SheetClose = Dialog.Close;
