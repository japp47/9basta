import { useEffect } from 'react';
import { Outlet, ScrollRestoration, useLocation, type Location } from 'react-router';
import { ErrorBoundary } from '@/components/feedback/ErrorBoundary';
import { Footer } from '@/components/layout/Footer';
import { Nav } from '@/components/layout/Nav';
import { CartSheet } from '@/features/cart/CartSheet';
import { GathriDrawer } from '@/features/gathri-chat/GathriDrawer';
import { GathriLauncher } from '@/features/gathri-chat/GathriLauncher';
import { useMotionAttribute } from '@/hooks/useMotionPreference';
import { useThemeAttribute } from '@/hooks/useTheme';
import { usePageGround } from './pageGround';

/** Scrolls to #section links (the router does not), once the section has rendered. */
function useHashScroll(): void {
  const { hash, pathname } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const frame = requestAnimationFrame(() => document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView());
    return () => cancelAnimationFrame(frame);
  }, [hash, pathname]);
}

/** The first page of a visit always has the same key, so a page opened in a used tab would start where the last one was left. */
const scrollKey = ({ key, pathname }: Location) => (key === 'default' ? pathname : key);

export function RootLayout() {
  useMotionAttribute();
  useHashScroll();
  const ground = usePageGround();
  // Chhutti is always black, so there is nothing to switch.
  const hasDarkTheme = ground !== 'night';
  useThemeAttribute(hasDarkTheme);
  return (
    <>
      <a href="#main" className="sr-only z-[80] rounded-full bg-ink px-5 py-3 text-paper focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Skip to content
      </a>
      <Nav ground={ground} hasDarkTheme={hasDarkTheme} />
      <main id="main" tabIndex={-1} className="outline-none">
        <Outlet />
      </main>
      <Footer ground={ground} />
      <ErrorBoundary fallback={null} name="overlays">
        <CartSheet />
        <GathriDrawer />
        {/* On the dark page the floating button would sit on the drum pads. The footer still opens the chat. */}
        {ground !== 'night' && <GathriLauncher />}
      </ErrorBoundary>
      <ScrollRestoration getKey={scrollKey} />
    </>
  );
}
