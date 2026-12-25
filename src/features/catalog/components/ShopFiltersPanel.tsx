import { Swatch } from '@/components/ui/Swatch';
import { BAG_COLOUR_IDS, BAG_COLOURS, CITIES, CITY_IDS } from '@/constants/catalog';
import { cn } from '@/lib/cn';
import { SIZE_IDS } from '../constants';
import type { ShopFilters } from '../filters';

interface ShopFiltersPanelProps {
  filters: ShopFilters;
  onChange: (next: ShopFilters) => void;
  onClear: () => void;
}

const GROUP = 'flex flex-col gap-3 border-b border-line py-5';
/** Floated, so the browser lays the legend out inside the group instead of on its top border. */
const GROUP_TITLE = 'float-left text-sm font-semibold';

export function ShopFiltersPanel({ filters, onChange, onClear }: ShopFiltersPanelProps) {
  const toggleCity = (city: (typeof CITY_IDS)[number]) =>
    onChange({ ...filters, cities: filters.cities.includes(city) ? filters.cities.filter((id) => id !== city) : [...filters.cities, city] });

  return (
    <div>
      <div className="flex items-center justify-between border-b-[1.5px] border-ink pb-2">
        <h2 className="text-sm font-semibold">Filter</h2>
        <button type="button" onClick={onClear} className="text-sm font-semibold text-mitti hover:underline">
          Clear all
        </button>
      </div>

      <fieldset className={GROUP}>
        <legend className={GROUP_TITLE}>Colour</legend>
        <div role="radiogroup" aria-label="Colour" className="flex flex-wrap gap-2.5">
          {BAG_COLOUR_IDS.map((id) => (
            <Swatch key={id} size="sm" colour={BAG_COLOURS[id].swatch} label={BAG_COLOURS[id].label} isSelected={filters.colour === id} onSelect={() => onChange({ ...filters, colour: filters.colour === id ? null : id })} />
          ))}
        </div>
      </fieldset>

      <fieldset className={GROUP}>
        <legend className={GROUP_TITLE}>Size</legend>
        <div role="radiogroup" aria-label="Size" className="flex gap-2">
          {SIZE_IDS.map((size) => (
            <button
              key={size}
              type="button"
              role="radio"
              aria-checked={filters.size === size}
              onClick={() => onChange({ ...filters, size: filters.size === size ? null : size })}
              className={cn('rounded-sm border-[1.5px] px-3 py-1.5 tabular-nums text-xs transition-colors', filters.size === size ? 'border-ink bg-ink text-paper' : 'border-line-strong hover:border-ink')}
            >
              {size}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className={GROUP}>
        <legend className={GROUP_TITLE}>City edition</legend>
        {CITY_IDS.map((id) => (
          <label key={id} className="flex cursor-pointer items-center gap-2.5 text-sm">
            <input type="checkbox" checked={filters.cities.includes(id)} onChange={() => toggleCity(id)} className="size-[18px] accent-ink" />
            {CITIES[id].name}
            <span className="font-dev text-muted" lang="hi">
              {CITIES[id].dev}
            </span>
          </label>
        ))}
      </fieldset>

      <fieldset className={cn(GROUP, 'border-b-0')}>
        <legend className={GROUP_TITLE}>Availability</legend>
        <label className="flex cursor-pointer items-center justify-between text-sm">
          Hide sold out
          <input type="checkbox" role="switch" checked={filters.hideSoldOut} onChange={() => onChange({ ...filters, hideSoldOut: !filters.hideSoldOut })} className="peer sr-only" />
          <span className="relative h-[22px] w-10 rounded-full bg-line transition-colors peer-checked:bg-ink peer-focus-visible:outline-3 peer-focus-visible:outline-mitti after:absolute after:top-[3px] after:left-[3px] after:size-4 after:rounded-full after:bg-paper after:transition-transform peer-checked:after:translate-x-[18px] peer-checked:after:bg-haldi" aria-hidden="true" />
        </label>
      </fieldset>
    </div>
  );
}
