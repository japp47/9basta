import { CreditLine } from '@/components/ui/CreditLine';
import { cn } from '@/lib/cn';
import { CREDITS } from './credits';

const LINK = 'underline decoration-current/40 underline-offset-4 hover:decoration-current';

/** Who took the photos on this page. Folded away, one line at rest. */
export function CreditList({ photos, className }: { photos: ReadonlyArray<keyof typeof CREDITS>; className?: string }) {
  return (
    <details className={cn('text-sm', className)}>
      <summary className="w-fit cursor-pointer underline-offset-4 hover:underline">Photo credits</summary>
      <p className="mt-2 max-w-[70ch]">The places and belongings are real photos by other people, shared under open licences. We cut them out and adjusted them.</p>
      <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
        {photos.map((id) => (
          <li key={id}>
            <CreditLine credit={CREDITS[id]} linkClassName={LINK} />
          </li>
        ))}
      </ul>
    </details>
  );
}
