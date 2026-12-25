import { create } from 'zustand';
import type { BuildConfig } from '@/features/builder/schemas';

export interface CartLine {
  id: string;
  title: string;
  detail: string;
  /** Preview price in rupees; the server reprices at checkout. */
  price: number;
  quantity: number;
  build: BuildConfig | null;
}

interface CartState {
  lines: CartLine[];
  isOpen: boolean;
  add: (line: Omit<CartLine, 'quantity'>) => void;
  remove: (id: string) => void;
  setOpen: (isOpen: boolean) => void;
  clear: () => void;
}

/** Client-only cart. In memory on purpose: nothing about a basket goes into localStorage. */
export const useCart = create<CartState>((set) => ({
  lines: [],
  isOpen: false,
  add: (line) =>
    set((state) => {
      const existing = state.lines.find((candidate) => candidate.id === line.id);
      if (existing) {
        return { lines: state.lines.map((candidate) => (candidate.id === line.id ? { ...candidate, quantity: candidate.quantity + 1 } : candidate)) };
      }
      return { lines: [...state.lines, { ...line, quantity: 1 }] };
    }),
  remove: (id) => set((state) => ({ lines: state.lines.filter((line) => line.id !== id) })),
  setOpen: (isOpen) => set({ isOpen }),
  clear: () => set({ lines: [] }),
}));

export function cartCount(lines: CartLine[]): number {
  return lines.reduce((sum, line) => sum + line.quantity, 0);
}

export function cartSubtotal(lines: CartLine[]): number {
  return lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
}
