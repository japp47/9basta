import { useSoundStore } from '@/hooks/useSound';

export function SoundButton({ className }: { className?: string }) {
  const { isOn, toggle } = useSoundStore();
  return (
    <button type="button" onClick={toggle} aria-pressed={!isOn} aria-label={isOn ? 'Turn sound off' : 'Turn sound on'} className={className}>
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M2 6h2.4L8 3v10L4.4 10H2Z" fill="currentColor" />
        {isOn ? <path d="M10.6 5.8a3.2 3.2 0 0 1 0 4.4M12.7 3.8a6 6 0 0 1 0 8.4" /> : <path d="m11 6 4 4M15 6l-4 4" />}
      </svg>
    </button>
  );
}
