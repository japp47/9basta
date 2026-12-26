import { useEffect, useId, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router';
import { Gathri } from '@/components/brand/Gathri';
import { Wordmark } from '@/components/brand/Wordmark';
import { MENU_CLOSE_DELAY_MS, MENU_OPEN_DELAY_MS } from '@/constants/motion';
import { ROUTES } from '@/constants/routes';
import { CartButton } from '@/features/cart/CartButton';
import { KlubBadge } from '@/features/klub/components/KlubBadge';
import { cn } from '@/lib/cn';
import { AnnouncementBar } from './AnnouncementBar';
import { LightSwitch } from './LightSwitch';
import { MegaMenu } from './MegaMenu';
import { MobileMenu } from './MobileMenu';
import { PRIMARY_LINKS } from './navigation';
import { useNavHeight } from './useNavHeight';

const LINK = cn(
  'relative flex items-center gap-1.5 py-2 text-[15px] font-semibold text-ink no-underline',
  'after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-left after:scale-x-0 after:bg-mitti after:transition-transform after:duration-200',
  'hover:after:scale-x-100 aria-[current=page]:after:scale-x-100',
);

interface NavProps {
  /** The page's ground. On night the bar goes dark; the menus it opens stay light. */
  ground?: 'cream' | 'night';
  /** Shows the light switch. */
  hasDarkTheme?: boolean;
}

export function Nav({ ground = 'cream', hasDarkTheme = false }: NavProps) {
  const menuId = useId();
  const [isMenuOpen, setMenuOpen] = useState(false);
  const [isMobileOpen, setMobileOpen] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const notice = useRef<HTMLDivElement>(null);
  const header = useRef<HTMLElement>(null);
  useNavHeight(notice, header);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (!isMenuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    /** A tap or a Tab press that lands outside the header closes the panel. */
    const onLeave = (event: Event) => {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onLeave);
    document.addEventListener('focusin', onLeave);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onLeave);
      document.removeEventListener('focusin', onLeave);
    };
  }, [isMenuOpen]);

  const schedule = (open: boolean) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMenuOpen(open), open ? MENU_OPEN_DELAY_MS : MENU_CLOSE_DELAY_MS);
  };
  const closeNow = () => {
    window.clearTimeout(timer.current);
    setMenuOpen(false);
  };
  const toggleNow = () => {
    window.clearTimeout(timer.current);
    setMenuOpen((open) => !open);
  };

  return (
    <>
      {/* Outside the header, so on a phone it scrolls away and only the menu bar stays. */}
      <AnnouncementBar ref={notice} />
      <header ref={header} className="sticky top-0 z-40 lg:relative">
        <div data-ground={ground} className={cn('relative border-b border-ink/10', ground === 'night' ? 'bg-night' : 'bg-cream/80 backdrop-blur-md dark:bg-cream/95')} onMouseLeave={() => schedule(false)}>
          <div className="wrap flex h-[58px] items-center gap-4 lg:h-[76px] lg:gap-10">
            <button type="button" className="flex size-11 flex-col justify-center gap-[5px] pl-2 lg:hidden" aria-label="Open menu" onClick={() => setMobileOpen(true)}>
              <span className="h-0.5 w-[22px] bg-ink" />
              <span className="h-0.5 w-4 bg-ink" />
              <span className="h-0.5 w-[22px] bg-ink" />
            </button>

            <Link to={ROUTES.HOME} className="flex flex-1 items-center justify-center gap-3 no-underline lg:flex-none" aria-label="9Basta home">
              <Gathri size={34} color="var(--color-ink)" bg="var(--color-paper)" blink />
              <Wordmark size={24} color="var(--color-ink)" bg="var(--color-cream)" />
            </Link>

            <nav aria-label="Main" className="hidden items-center gap-7 lg:ml-6 lg:flex">
              <div className="flex items-center" onMouseEnter={() => schedule(true)}>
                <NavLink to={ROUTES.SHOP} end className={cn(LINK, isMenuOpen && 'after:scale-x-100')} onClick={closeNow}>
                  Shop
                </NavLink>
                <button type="button" className="flex size-7 items-center justify-center rounded-full hover:bg-ink/5" aria-label="Shop menu" aria-expanded={isMenuOpen} aria-controls={menuId} onClick={toggleNow}>
                  <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" className={cn('transition-transform', isMenuOpen && 'rotate-180')}>
                    <path d="M2 3.5 L5 6.5 L8 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
                  </svg>
                </button>
              </div>
              {PRIMARY_LINKS.map((link) => (
                // A link to a section is never the current page: its page has a link of its own.
                <NavLink key={link.label} to={link.to} end aria-current={link.to.includes('#') ? 'false' : 'page'} className={LINK} onMouseEnter={() => schedule(false)}>
                  {link.label}
                  {link.badge && <span className="rounded-full bg-mitti px-1.5 py-0.5 text-[10px] text-paper">{link.badge}</span>}
                </NavLink>
              ))}
            </nav>

            <div className="flex items-center gap-1.5 lg:ml-auto">
              {/* On a small laptop the switch needs this room, and the Klub link is right there. */}
              <div className={cn('hidden sm:block', hasDarkTheme && 'lg:max-xl:hidden')}>
                <KlubBadge />
              </div>
              {hasDarkTheme && <LightSwitch />}
              <CartButton />
            </div>
          </div>
          {isMenuOpen && (
            <div data-ground="cream">
              <MegaMenu id={menuId} onNavigate={closeNow} />
            </div>
          )}
        </div>
        <MobileMenu open={isMobileOpen} onOpenChange={setMobileOpen} />
      </header>
    </>
  );
}
