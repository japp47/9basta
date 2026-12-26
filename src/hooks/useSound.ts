import { create } from 'zustand';

interface SoundState {
  isOn: boolean;
  toggle: () => void;
}

/** The sound switch. Nothing on the site makes a sound until the visitor presses something. Lasts until a reload, like the pause switch. */
export const useSoundStore = create<SoundState>((set) => ({
  isOn: true,
  toggle: () => set((state) => ({ isOn: !state.isOn })),
}));
