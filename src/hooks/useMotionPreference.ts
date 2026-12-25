import { useEffect, useSyncExternalStore } from 'react';
import { create } from 'zustand';

const REDUCED_QUERY = '(prefers-reduced-motion: reduce)';

interface MotionState {
  isPaused: boolean;
  toggle: () => void;
}

/** The site-wide "pause motion" switch (WCAG 2.2.2). Survives navigation, not reloads. */
export const useMotionStore = create<MotionState>((set) => ({
  isPaused: false,
  toggle: () => set((state) => ({ isPaused: !state.isPaused })),
}));

function subscribe(callback: () => void): () => void {
  const query = window.matchMedia(REDUCED_QUERY);
  query.addEventListener('change', callback);
  return () => query.removeEventListener('change', callback);
}

export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(REDUCED_QUERY).matches,
    () => false,
  );
}

/** True when ambient motion may run: the OS allows it and the visitor has not paused it. */
export function useAmbientMotion(): boolean {
  const reduced = usePrefersReducedMotion();
  const isPaused = useMotionStore((state) => state.isPaused);
  return !reduced && !isPaused;
}

/** Mirrors the pause switch onto <html data-motion>, so CSS animations pause too. */
export function useMotionAttribute(): void {
  const isPaused = useMotionStore((state) => state.isPaused);
  useEffect(() => {
    document.documentElement.dataset.motion = isPaused ? 'paused' : 'on';
  }, [isPaused]);
}
