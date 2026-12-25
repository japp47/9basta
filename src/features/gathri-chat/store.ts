import { create } from 'zustand';
import type { QuestionId } from './content';

interface ChatState {
  isOpen: boolean;
  asked: QuestionId[];
  open: () => void;
  close: () => void;
  ask: (id: QuestionId) => void;
}

export const useGathriChat = create<ChatState>((set) => ({
  isOpen: false,
  asked: [],
  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
  ask: (id) => set((state) => (state.asked.includes(id) ? state : { asked: [...state.asked, id] })),
}));
