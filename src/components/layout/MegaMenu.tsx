import { Link } from 'react-router';
import { Gathri } from '@/components/brand/Gathri';
import { TextLink } from '@/components/ui/TextLink';
import { CITIES, CITY_IDS } from '@/constants/catalog';
import { ROUTES } from '@/constants/routes';
import { ProductVisual } from '@/features/catalog/components/ProductVisual';
import { shopHref } from '@/features/catalog/filters';
import { cn } from '@/lib/cn';
import { MENU_BAGS, SHOP_MENU } from './navigation';

interface MegaMenuProps {
  id: string;
  onNavigate: () => void;
}

/** The shop panel: the bags first, as pictures, then the small things, then the cities. */
export function MegaMenu({ id, onNavigate }: MegaMenuProps) {
  return (
    <div id={id} className="absolute inset-x-0 top-full border-b border-ink/10 bg-cream shadow-menu motion-safe:animate-[fade-in_.15s_ease]">
      <div className="wrap grid grid-cols-[minmax(0,2.4fr)_minmax(0,1fr)] gap-12 pt-7 pb-6">
        <ul className="grid grid-cols-3 gap-4">
          {MENU_BAGS.map((bag) => (
            <li key={bag.name}>
              <Link data-ground="bright" to={bag.to} onClick={onNavigate} className={cn('group relative flex h-[236px] flex-col gap-1 overflow-hidden rounded-tile p-5 no-underline', bag.ground)}>
                <span className="font-display text-2xl leading-none font-bold tracking-tight">{bag.name}</span>
                <span className="text-sm">{bag.line}</span>
                <span className="absolute inset-x-0 -bottom-7 flex justify-center transition-transform duration-300 ease-(--ease-soft) group-hover:-translate-y-1.5">
                  <ProductVisual visual={bag.visual} size={176} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="grid grid-cols-2 content-start gap-x-8">
          {SHOP_MENU.map((column) => (
            <div key={column.title} className="flex flex-col items-start gap-1">
              <Link to={column.to} onClick={onNavigate} className="mb-1.5 font-display text-xl leading-tight font-bold tracking-tight text-ink no-underline hover:text-mitti">
                {column.title}
              </Link>
              {column.links.map((link) => (
                <Link key={link.label} to={link.to} onClick={onNavigate} className="py-1.5 text-[15px] text-body no-underline underline-offset-4 hover:text-ink hover:underline">
                  {link.label}
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-ink/10">
        <div className="wrap flex flex-wrap items-center gap-x-6 gap-y-2 py-4">
          <span className="text-sm font-semibold">City editions</span>
          <ul className="flex flex-1 flex-wrap items-center gap-x-1 gap-y-2">
            {CITY_IDS.map((cityId) => {
              const city = CITIES[cityId];
              return (
                <li key={cityId}>
                  <Link to={shopHref(ROUTES.SHOP, { cities: [cityId] })} onClick={onNavigate} className="flex items-center gap-2 rounded-full py-1 pr-3 pl-1 text-sm text-ink no-underline transition-colors hover:bg-paper">
                    <span className="flex size-8 items-center justify-center rounded-full" style={{ background: city.patchBg }}>
                      <Gathri size={20} color={city.patchFg} bg={city.patchBg} motif={cityId} />
                    </span>
                    {city.name}
                  </Link>
                </li>
              );
            })}
          </ul>
          <TextLink to={ROUTES.SHOP} onClick={onNavigate}>
            See the whole shop
          </TextLink>
        </div>
      </div>
    </div>
  );
}
