import type { ReactNode } from 'react';
import type { CharmId } from '@/constants/jaali';

const LINE = '#1C1714';
const CREAM = '#F7F0E2';

/** Drawn on a 64 × 64 grid with one line weight, so the six read as a set at 28px and on the 3D bag. */
const ART: Record<CharmId, ReactNode> = {
  chai: (
    <>
      <path d="M15 9H49L44 53Q43.5 58 38.5 58H25.5Q20.5 58 20 53Z" fill={CREAM} />
      <path d="M16.6 21H47.4L44 53Q43.5 58 38.5 58H25.5Q20.5 58 20 53Z" fill="#C67A35" stroke="none" />
      <path d="M26 25L27.5 52M38 25L36.5 52M32 25V52" stroke="#E3A565" strokeWidth="2.6" />
      <path d="M15 9H49L44 53Q43.5 58 38.5 58H25.5Q20.5 58 20 53Z" fill="none" />
    </>
  ),
  train: (
    <>
      <path d="M12 18Q12 8 22 8H42Q52 8 52 18V50Q52 54 48 54H16Q12 54 12 50Z" fill="#8E2F3C" />
      <path d="M12 32H52V40H12Z" fill="#F0B429" stroke="none" />
      <path d="M18 16H29V28H18ZM35 16H46V28H35Z" fill={CREAM} />
      <circle cx="21" cy="46.5" r="3" fill={CREAM} stroke="none" />
      <circle cx="43" cy="46.5" r="3" fill={CREAM} stroke="none" />
      <path d="M20 54V59M44 54V59" />
    </>
  ),
  patang: (
    <>
      <path d="M32 5L55 27L32 49L9 27Z" fill="#D8452B" />
      <path d="M32 5L55 27H9Z" fill="#F0B429" stroke="none" />
      <path d="M32 5L55 27L32 49L9 27ZM32 5V49M9 27Q32 15 55 27" fill="none" />
      <path d="M32 49L25 59H39Z" fill="#3D52C8" />
    </>
  ),
  kamal: (
    <>
      <path d="M32 50C16 50 6 41 5 29C14 28 21 32 25 38M32 50C48 50 58 41 59 29C50 28 43 32 39 38" fill="#E88B9B" />
      <path d="M32 50C20 44 15 31 18 18C27 21 32 28 32 38C32 28 37 21 46 18C49 31 44 44 32 50Z" fill="#F2A9B4" />
      <path d="M32 50C24 42 23 24 32 10C41 24 40 42 32 50Z" fill="#FBD5DA" />
      <path d="M19 55H45" stroke="#4E8A57" strokeWidth="5" />
    </>
  ),
  auto: (
    <>
      <path d="M7 46V27Q7 11 23 11H38Q48 11 51 22L57 38V46Z" fill="#F0B429" />
      <path d="M7 34H56L57 38V46H7Z" fill="#3F7D4E" />
      <path d="M14 20H27V32H14ZM33 20H43.5L47 32H33Z" fill={CREAM} />
      <circle cx="18" cy="48" r="7" fill={LINE} />
      <circle cx="46" cy="48" r="7" fill={LINE} />
      <circle cx="18" cy="48" r="2.2" fill={CREAM} stroke="none" />
      <circle cx="46" cy="48" r="2.2" fill={CREAM} stroke="none" />
    </>
  ),
  rocket: (
    <>
      <path d="M27 46L32 60L37 46Z" fill="#F0B429" />
      <path d="M21 30L11 43V50L22 45M43 30L53 43V50L42 45" fill="#D8452B" />
      <path d="M32 4C42 13 45 29 41 47H23C19 29 22 13 32 4Z" fill={CREAM} />
      <path d="M32 4C36.5 8 39.5 13 41.2 19H22.8C24.5 13 27.5 8 32 4Z" fill="#D8452B" />
      <circle cx="32" cy="29" r="5.5" fill="#5B8DC9" />
    </>
  ),
};

interface CharmProps {
  id: CharmId;
  size: number;
  className?: string;
}

/** A rubber charm for the Jaali. Always decorative: the control or bag it sits in carries the name. */
export function Charm({ id, size, className }: CharmProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width={size} height={size} stroke={LINE} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" className={className} aria-hidden="true">
      {ART[id]}
    </svg>
  );
}
