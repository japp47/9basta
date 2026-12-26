import { cn } from '@/lib/cn';
import { PLACES, type PlaceId } from './places';

const PHONE = '(max-aspect-ratio: 1/1)';

/** A real place behind everything else, black and white. */
export function PlacePhoto({ place, className, isHidden }: { place: PlaceId; className?: string; isHidden?: boolean }) {
  return (
    <picture hidden={isHidden}>
      <source media={PHONE} srcSet={PLACES[place].tall} />
      <img src={PLACES[place].wide} alt="" decoding="async" draggable={false} className={cn('absolute inset-0 size-full object-cover', className)} />
    </picture>
  );
}
