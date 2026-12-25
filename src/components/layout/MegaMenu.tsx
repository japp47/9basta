import { Link } from 'react-router';
import { BagIllustration } from '@/components/brand/BagIllustration';
import { Gathri } from '@/components/brand/Gathri';
import { CITIES, CITY_IDS } from '@/constants/catalog';
import { CORE_22L_SLUG, productPath, ROUTES } from '@/constants/routes';
import { shopHref } from '@/features/catalog/filters';
import { DropProgress } from '@/features/drop/DropProgress';
import { SHOP_MENU } from './navigation';

interface MegaMenuProps {
  id: string;
  onNavigate: () => void;
}

const COLUMN_HEAD = 'flex justify-between border-b-[1.5px] border-ink pb-2 mb-1.5 text-sm font-semibold text-ink no-underline hover:text-mitti hover:border-mitti';
const ITEM = 'flex items-center gap-3 rounded-sm px-2.5 py-2 -mx-2.5 text-[15px] text-ink no-underline transition-colors hover:bg-chalk';

export function MegaMenu({ id, onNavigate }: MegaMenuProps) {
  return (
    <div id={id} className="absolute inset-x-0 top-full z-50 border-b border-line bg-paper shadow-menu">
      <div className="wrap grid grid-cols-[repeat(4,minmax(0,1fr))_1.3fr] gap-10 py-8">
        {SHOP_MENU.map((column) => (
          <div key={column.title} className="flex flex-col gap-1">
            <Link to={column.to} className={COLUMN_HEAD} onClick={onNavigate}>
              {column.title}
            </Link>
            {column.links.map((link) => (
              <Link key={link.label} to={link.to} className={ITEM} onClick={onNavigate}>
                {link.label}
                {link.badge && <span className="ml-auto tabular-nums text-[10px] text-mitti">{link.badge}</span>}
              </Link>
            ))}
          </div>
        ))}

        <div className="flex flex-col gap-1">
          <Link to={shopHref(ROUTES.SHOP, { category: 'yours' })} className={COLUMN_HEAD} onClick={onNavigate}>
            City editions
          </Link>
          {CITY_IDS.map((cityId) => {
            const city = CITIES[cityId];
            return (
              <Link key={city.id} to={shopHref(ROUTES.SHOP, { cities: [city.id] })} className={ITEM} onClick={onNavigate}>
                <span className="flex size-8 items-center justify-center rounded-sm" style={{ background: city.patchBg }}>
                  <Gathri size={22} color={city.patchFg} bg={city.patchBg} motif={city.id} />
                </span>
                {city.name}
                <span className="font-dev text-muted" lang="hi">
                  {city.dev}
                </span>
              </Link>
            );
          })}
        </div>

        <Link to={productPath(CORE_22L_SLUG)} onClick={onNavigate} className="flex items-center gap-4 rounded-tile bg-haldi p-5 text-ink no-underline transition-transform hover:-translate-y-0.5">
          <BagIllustration size={150} colour="ink" patch="lko" showTag />
          <div className="flex flex-1 flex-col gap-2">
            <span className="font-display tracking-tight text-4xl leading-none font-semibold">Core 22L</span>
            <DropProgress variant="compact" />
            <span className="mt-1 text-sm font-semibold">Shop Drop 001</span>
          </div>
        </Link>
      </div>
    </div>
  );
}
