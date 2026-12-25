import { useEffect, useId, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router';
import { Gathri } from '@/components/brand/Gathri';
import { Wordmark } from '@/components/brand/Wordmark';
import { BRAND } from '@/constants/colours';
import { MENU_CLOSE_DELAY_MS, MENU_OPEN_DELAY_MS } from '@/constants/motion';
import { ROUTES } from '@/constants/routes';
import { CartButton } from '@/features/cart/CartButton';
import { KlubBadge } from '@/features/klub/components/KlubBadge';
import { cn } from '@/lib/cn';
import { AnnouncementBar } from './AnnouncementBar';
import { MegaMenu } from './MegaMenu';
import { MobileMenu } from './MobileMenu';
import { PRIMARY_LINKS } from './navigation';

const LINK = cn(
  'relative flex items-center gap-1.5 py-2 text-[15px] font-semibold text-ink no-underline',
  'after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-left after:scale-x-0 after:bg-mitti after:transition-transform after:duration-200',
  'hover:after:scale-x-100 aria-[current=page]:after:scale-x-100 aria-expanded:after:scale-x-100',
);

export function Nav() {
  const menuId = useId();
  const [isMenuOpen, setMenuOpen] = useState(false);
  const [isMobileOpen, setMobileOpen] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (!isMenuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isMenuOpen]);

  const schedule = (open: boolean) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMenuOpen(open), open ? MENU_OPEN_DELAY_MS : MENU_CLOSE_DELAY_MS);
  };
  const closeNow = () => {
    window.clearTimeout(timer.current);
    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 lg:static">
      <AnnouncementBar />
      <div className="relative border-b border-ink/10 bg-cream/80 backdrop-blur-md" onMouseLeave={() => schedule(false)}>
        <div className="wrap flex h-[58px] items-center gap-4 lg:h-[76px] lg:gap-10">
          <button type="button" className="flex size-11 flex-col justify-center gap-[5px] pl-2 lg:hidden" aria-label="Open menu" onClick={() => setMobileOpen(true)}>
            <span className="h-0.5 w-[22px] bg-ink" />
            <span className="h-0.5 w-4 bg-ink" />
            <span className="h-0.5 w-[22px] bg-ink" />
          </button>

          <Link to={ROUTES.HOME} className="flex flex-1 items-center justify-center gap-3 no-underline lg:flex-none" aria-label="9Basta home">
            <Gathri size={34} color={BRAND.INK} bg={BRAND.PAPER} blink />
            <Wordmark size={24} />
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-7 lg:ml-6 lg:flex">
            <button
              type="button"
              className={LINK}
              aria-expanded={isMenuOpen}
              aria-controls={menuId}
              onClick={() => setMenuOpen((open) => !open)}
              onMouseEnter={() => schedule(true)}
            >
              Shop
              <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" className={cn('transition-transform', isMenuOpen && 'rotate-180')}>
                <path d="M2 3.5 L5 6.5 L8 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
              </svg>
            </button>
            {PRIMARY_LINKS.map((link) => (
              <NavLink key={link.label} to={link.to} end className={LINK} onMouseEnter={() => schedule(false)}>
                {link.label}
                {link.badge && <span className="rounded-full bg-mitti px-1.5 py-0.5 text-[10px] text-paper">{link.badge}</span>}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-1.5 lg:ml-auto">
            <div className="hidden sm:block">
              <KlubBadge />
            </div>
            <CartButton />
          </div>
        </div>
        {isMenuOpen && <MegaMenu id={menuId} onNavigate={closeNow} />}
      </div>
      <MobileMenu open={isMobileOpen} onOpenChange={setMobileOpen} />
    </header>
  );
}
