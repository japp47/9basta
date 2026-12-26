import { Link } from 'react-router';
import { Gathri } from '@/components/brand/Gathri';
import { Wordmark } from '@/components/brand/Wordmark';
import { Sheet, SheetClose } from '@/components/ui/Sheet';
import { CITIES, CITY_IDS } from '@/constants/catalog';
import { ROUTES } from '@/constants/routes';
import { ProductVisual } from '@/features/catalog/components/ProductVisual';
import { shopHref } from '@/features/catalog/filters';
import { useGathriChat } from '@/features/gathri-chat/store';
import { cn } from '@/lib/cn';
import { MENU_BAGS, PRIMARY_LINKS, SHOP_MENU } from './navigation';

/** One big row of the menu. */
const ROW = 'border-b border-ink/10 py-2.5 font-display tracking-tight text-3xl font-semibold text-ink';

interface MobileMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function MobileMenu({ open, onOpenChange }: MobileMenuProps) {
  const openChat = useGathriChat((state) => state.open);
  const close = () => onOpenChange(false);
  const askGathri = () => {
    close();
    openChat();
  };
  return (
    <Sheet open={open} onOpenChange={onOpenChange} side="full" title="Menu">
      <header className="flex h-[58px] items-center justify-between border-b border-line px-3">
        <span className="flex items-center gap-2 pl-2">
          <Gathri size={28} color="var(--color-ink)" bg="var(--color-paper)" />
          <Wordmark size={20} color="var(--color-ink)" bg="var(--color-paper)" />
        </span>
        <SheetClose className="flex size-11 items-center justify-center rounded-full hover:bg-chalk" aria-label="Close menu">
          <span aria-hidden="true" className="text-3xl leading-none">×</span>
        </SheetClose>
      </header>
      <nav aria-label="Mobile" className="flex flex-1 flex-col gap-8 overflow-y-auto bg-cream px-5 py-6">
        <ul className="grid grid-cols-3 gap-2.5">
          {MENU_BAGS.map((bag) => (
            <li key={bag.name}>
              <Link data-ground="bright" to={bag.to} onClick={close} className={cn('relative flex h-[168px] flex-col overflow-hidden rounded-card p-3 no-underline sm:h-[190px]', bag.ground)}>
                <span className="font-display text-sm leading-tight font-bold sm:text-xl">{bag.name}</span>
                <span className="absolute inset-x-0 -bottom-3 flex justify-center">
                  <ProductVisual visual={bag.visual} size={118} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <ul className="flex flex-col">
          <li>
            <Link to={ROUTES.SHOP} onClick={close} className={cn(ROW, 'block no-underline')}>
              Shop
            </Link>
          </li>
          {PRIMARY_LINKS.map((link) => (
            <li key={link.label}>
              <Link to={link.to} onClick={close} className={cn(ROW, 'flex items-center gap-3 no-underline')}>
                {link.label}
                {link.badge && <span className="rounded-full bg-mitti px-2 py-0.5 font-sans text-[11px] font-semibold text-paper normal-case">{link.badge}</span>}
              </Link>
            </li>
          ))}
          <li>
            <button type="button" onClick={askGathri} className={cn(ROW, 'w-full text-left')}>
              Ask Gathri
            </button>
          </li>
          <li>
            <Link to={ROUTES.CONTACT} onClick={close} className={cn(ROW, 'block no-underline')}>
              Contact us
            </Link>
          </li>
        </ul>
        <div className="grid grid-cols-2 gap-6">
          {SHOP_MENU.map((column) => (
            <div key={column.title} className="flex flex-col gap-2">
              <Link to={column.to} onClick={close} className="text-sm font-semibold text-ink no-underline">
                {column.title}
              </Link>
              {column.links.map((link) => (
                <Link key={link.label} to={link.to} onClick={close} className="text-[15px] text-body no-underline">
                  {link.label}
                </Link>
              ))}
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {CITY_IDS.map((cityId) => (
            <Link
              key={cityId}
              to={shopHref(ROUTES.SHOP, { cities: [cityId] })}
              onClick={close}
              className="rounded-full border-[1.5px] border-ink px-3 py-2 tabular-nums text-xs text-ink no-underline"
            >
              {CITIES[cityId].code}
            </Link>
          ))}
        </div>
      </nav>
    </Sheet>
  );
}
