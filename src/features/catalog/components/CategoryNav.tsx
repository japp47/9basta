import { cn } from '@/lib/cn';
import { CATEGORIES, CATEGORY_IDS, type CategoryId } from '../constants';

interface CategoryNavProps {
  value: CategoryId;
  onChange: (category: CategoryId) => void;
}

/** The parts of the shop, as big words. Phones swipe along them. */
export function CategoryNav({ value, onChange }: CategoryNavProps) {
  return (
    <nav aria-label="Shop categories" className="-mx-4 overflow-x-auto px-4 md:-mx-12 md:px-12 [scrollbar-width:none]">
      <ul className="flex min-w-max gap-x-7 lg:gap-x-10">
        {CATEGORY_IDS.map((id) => (
          <li key={id}>
            <button
              type="button"
              onClick={() => onChange(id)}
              aria-current={value === id ? 'true' : undefined}
              className={cn('headline min-h-12 text-[clamp(1.5rem,1.1rem+1.3vw,2.375rem)] leading-none transition-opacity', value === id ? 'underline decoration-mitti decoration-4 underline-offset-8' : 'opacity-55 hover:opacity-100')}
            >
              {CATEGORIES[id].label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
