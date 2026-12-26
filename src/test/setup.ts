import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, beforeEach, vi } from 'vitest';
import { useCart } from '@/features/cart/store';
import { useGathriChat } from '@/features/gathri-chat/store';
import { useThemeStore } from '@/hooks/useTheme';
import { createDb } from '@/mocks/db';
import { createHandlers } from '@/mocks/handlers';
import { server } from '@/mocks/server';

// Pages load on demand, which can take over the default second on a busy machine or in CI.
configure({ asyncUtilTimeout: 5_000 });

beforeAll(() => {
  // An unmocked request is a bug in the test or a missing handler, never a real network call.
  server.listen({ onUnhandledFrame: 'error' });
});

beforeEach(() => {
  // A fresh in-memory backend per test, so votes and upvotes never leak between tests.
  server.resetHandlers(...createHandlers(createDb()));
  // These stores outlive a render. A drawer left open by one test would hide the page from the next.
  useCart.setState(useCart.getInitialState());
  useGathriChat.setState(useGathriChat.getInitialState());
  useThemeStore.setState(useThemeStore.getInitialState());

  // jsdom has no layout, observers or WebGL. The app treats these as an older browser: no 3D, SVG fallback.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
  Element.prototype.scrollIntoView = vi.fn();
  Element.prototype.animate = vi.fn();
  Element.prototype.setPointerCapture = vi.fn();
  window.matchMedia = vi.fn((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: () => false,
  }));
});

afterEach(() => cleanup());
afterAll(() => server.close());
