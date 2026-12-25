import { create } from 'zustand';
import type { QuestionId } from './content';

interface ChatState {
  isOpen: boolean;
  isNudgeDismissed: boolean;
  asked: QuestionId[];
  open: () => void;
  close: () => void;
  dismissNudge: () => void;
  ask: (id: QuestionId) => void;
}

export const useGathriChat = create<ChatState>((set) => ({
  isOpen: false,
  isNudgeDismissed: false,
  asked: [],
  open: () => set({ isOpen: true, isNudgeDismissed: true }),
  close: () => set({ isOpen: false }),
  dismissNudge: () => set({ isNudgeDismissed: true }),
  ask: (id) => set((state) => (state.asked.includes(id) ? state : { asked: [...state.asked, id] })),
}));
