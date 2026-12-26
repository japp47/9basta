import { INSTAGRAM } from '@/constants/contact';

const IN_TEXT = 'font-semibold underline underline-offset-4';

/** Our Instagram, by its handle. Looks like a link in a sentence unless it is given a look of its own. */
export function InstagramLink({ className = IN_TEXT }: { className?: string }) {
  return (
    <a href={INSTAGRAM.url} target="_blank" rel="noopener noreferrer" className={className}>
      {INSTAGRAM.handle}
    </a>
  );
}
