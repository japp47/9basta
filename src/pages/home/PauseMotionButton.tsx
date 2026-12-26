import { useMotionStore } from '@/hooks/useMotionPreference';

export function PauseMotionButton({ className }: { className?: string }) {
  const { isPaused, toggle } = useMotionStore();
  return (
    <button type="button" onClick={toggle} aria-pressed={isPaused} aria-label={isPaused ? 'Play animations' : 'Pause animations'} className={className}>
      <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
        {isPaused ? <path d="M3 1.5 L12 7 L3 12.5 Z" /> : <path d="M3.5 1.5h2v11h-2zM8.5 1.5h2v11h-2z" />}
      </svg>
    </button>
  );
}
