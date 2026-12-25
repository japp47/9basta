import { useEffect } from 'react';
import { Outlet, ScrollRestoration, useLocation } from 'react-router';
import { ErrorBoundary } from '@/components/feedback/ErrorBoundary';
import { Footer } from '@/components/layout/Footer';
import { Nav } from '@/components/layout/Nav';
import { CartSheet } from '@/features/cart/CartSheet';
import { GathriDrawer } from '@/features/gathri-chat/GathriDrawer';
import { GathriLauncher } from '@/features/gathri-chat/GathriLauncher';
import { useMotionAttribute } from '@/hooks/useMotionPreference';

/** Scrolls to #section links (the router does not), once the section has rendered. */
function useHashScroll(): void {
  const { hash, pathname } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const frame = requestAnimationFrame(() => document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView());
    return () => cancelAnimationFrame(frame);
  }, [hash, pathname]);
}

export function RootLayout() {
  useMotionAttribute();
  useHashScroll();
  return (
    <>
      <a href="#main" className="sr-only z-[80] rounded-full bg-ink px-5 py-3 text-paper focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Skip to content
      </a>
      <Nav />
      <main id="main" tabIndex={-1} className="outline-none">
        <Outlet />
      </main>
      <Footer />
      <ErrorBoundary fallback={null} name="overlays">
        <CartSheet />
        <GathriDrawer />
        <GathriLauncher />
      </ErrorBoundary>
      <ScrollRestoration />
    </>
  );
}
