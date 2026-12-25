import type { ReactNode } from 'react';
import { Gathri } from '@/components/brand/Gathri';
import { JaaliIllustration } from '@/components/brand/JaaliIllustration';
import { BRAND } from '@/constants/colours';
import { DEFAULT_JAALI_COLOUR } from '@/constants/jaali';
import { cn } from '@/lib/cn';
import { CATEGORIES, CATEGORY_IDS, type CategoryId } from '../constants';

const THUMB: Record<CategoryId, { bg: string; art: ReactNode }> = {
  all: { bg: 'bg-haldi', art: <Gathri size={56} mood="happy" color={BRAND.INK} bg={BRAND.HALDI} /> },
  bags: { bg: 'bg-chalk', art: <JaaliIllustration size={70} colour={DEFAULT_JAALI_COLOUR} /> },
  acc: { bg: 'bg-ink', art: <Gathri size={56} color={BRAND.HALDI} bg={BRAND.INK} /> },
  yours: { bg: 'bg-chalk', art: <Gathri size={56} color={BRAND.MITTI} bg={BRAND.CHALK} motif="lko" /> },
  tags: { bg: 'bg-mitti', art: <Gathri size={56} mood="wink" color={BRAND.PAPER} bg={BRAND.MITTI} /> },
  archive: { bg: 'bg-line', art: <Gathri size={56} mood="sleepy" color={BRAND.INK} bg={BRAND.LINE} /> },
};

interface CategoryNavProps {
  value: CategoryId;
  onChange: (category: CategoryId) => void;
}

export function CategoryNav({ value, onChange }: CategoryNavProps) {
  return (
    <nav aria-label="Shop categories" className="-mx-4 -my-2 overflow-x-auto px-4 py-2 [scrollbar-width:none]">
      <ul className="flex min-w-max justify-between gap-3.5 lg:min-w-0">
        {CATEGORY_IDS.map((id) => {
          const isActive = value === id;
          return (
            <li key={id}>
              <button type="button" onClick={() => onChange(id)} aria-current={isActive ? 'true' : undefined} className="group flex w-[104px] flex-col items-center gap-2.5 sm:w-[118px]">
                <span
                  className={cn(
                    'flex size-20 items-center justify-center rounded-full transition-[transform,box-shadow] duration-200 group-hover:-translate-y-1 sm:size-24',
                    THUMB[id].bg,
                    isActive && 'shadow-[0_0_0_3px_var(--color-paper),0_0_0_5px_var(--color-ink)]',
                  )}
                >
                  {THUMB[id].art}
                </span>
                <span className={cn('border-b-2 pb-0.5 text-sm', isActive ? 'border-mitti font-semibold' : 'border-transparent')}>{CATEGORIES[id].label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
