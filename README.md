# 9Basta web

The 9Basta storefront and the Klub, its community. Bags sell in numbered drops. Drop 001 is the Jaali 20L, and
its waitlist is open. Klub members share builds, upvote them, vote on the next drop and start city chapters.

This repo is the frontend only. Every API call goes to a mock backend (MSW) that enforces the same rules the
real server will, so the UI is already built against the contract.

## Run it

Needs Node 22 or newer.

```bash
npm install
npm run dev        # http://localhost:5173, mock API on
npm run check      # typecheck, lint, tests, production build
```

| Script | What it does |
|---|---|
| `dev` | Vite dev server |
| `build` | Type-checks, then builds to `dist/` |
| `preview` | Serves `dist/` |
| `typecheck` | `tsc` on the app, no output |
| `lint` | ESLint: TypeScript strict, React hooks (React Compiler rules), jsx-a11y |
| `test` / `test:watch` | Vitest with Testing Library, against the mock API |

## Stack

- **React 19, TypeScript (strict), Vite 8**
- **Tailwind CSS v4.** Tokens live in `src/styles/index.css` under `@theme`. See [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md).
- **React Router 8.** Each page is its own lazy chunk.
- **TanStack Query** for server state, **zustand** for the cart and UI state, **zod** at every trust boundary (API responses, URL params, env).
- **Three.js through React Three Fiber and Drei** for the 3D bag.
- **Radix Dialog** for sheets and drawers, **sonner** for toasts.
- **MSW** as the mock API, in the browser and in tests.

## Layout

```
src/
  app/          providers, router, root layout, query client
  pages/        one file per route; page-only sections in pages/home, pages/product
  features/     one folder per domain: api.ts, hooks, schemas, queryKeys, components
    bag3d/        the 3D Jaali 20L and Core 22L (procedural models, textures, turntable, hold to open, fallback)
    builder/      colour / patch / name / add-ons, pricing, shareable build URLs
    catalog/      products, shop filters
    community/    member builds, upvotes, sharing a build
    klub/         joining, member card, the live vote, city chapters
    drop/         the current drop: its stage, copy and counter
    waitlist/     joining the Drop 001 waitlist, and the charm picker
    cart/         in-memory cart
    gathri-chat/  the Gathri helper drawer
  components/   shared UI (ui/), brand art (brand/), layout, error and empty states
  api/          fetch client, endpoint templates, AppError
  constants/    routes, catalogue data, prices, colours, HTTP codes
  config/env.ts the only place env is read (validated)
  mocks/        launch data, sample data for tests, in-memory db, MSW handlers
  test/         test setup, render helper, sample-data loader
```

## Waitlist and live

`GET /drops/current` returns `stage: 'waitlist' | 'live'` and the drop's `productSlug`. Everything follows from it:

- **`waitlist`**: the home page (`#waitlist`) and the Jaali page collect a WhatsApp number or email (`POST /drops/current/waitlist`).
  There is no Add to bag, no cart button and no counter.
- **`live`**: the counter, the cart and Add to bag come back, for that drop's product only.

Opening the drop needs no frontend change. The words for each stage are in `src/features/drop/copy.ts`.
Counts (members, votes, bags sold) stay hidden at zero, and show once the API returns real ones.

## The 3D bags

`features/bag3d` builds both bags from primitives, so it needs no model files. `BagModelSpec` in `model.ts` says
which bag to draw. They show in the home hero and on the product pages, and update live as you change them.

- **Shared body** (`BagBody`, `bodyShape.ts`): the pack is a formula, so panels, pockets, zips and straps are laid on
  its curve instead of placed by eye. Change the shape there and every part follows.
- **Jaali 20L:** a panel with 20 slots cut through it, two ears, and up to three charms pressed in. The slot and charm
  positions are in `components/brand/jaaliGeometry.ts`, shared with the SVG drawing.
- **Core 22L:** a front pocket (the city patch's Gathri and the embroidered name) and a city tag on a damped pendulum.

How they behave:

- It loads in its own chunk (about 270 KB gzip), only on pages that show it.
- If WebGL is missing, or the scene throws, the SVG illustration takes its place.
- Off screen it stops rendering. With reduced motion, or after "Pause animations" in the footer, it stops moving.
- The canvas is a slider for screen readers and keyboards: arrow keys turn it, and Front, Side and Back jump to a view.

## Mock API

`VITE_ENABLE_API_MOCKS=true` starts the MSW service worker before the app renders.

- `src/mocks/seed.ts` is the site before launch: the real range, and zero members, votes, builds and sales.
- `src/mocks/sampleSeed.ts` is made-up activity for tests of a busy, live site. Never import it from app code.

**The mock saves nothing.** A production build with mocks on is a preview: it says so in the top bar and after
every form, because nobody's number would reach you. It gives out no roll numbers either, so voting, backing a city and
posting a build stay closed there. To try them, run `npm run dev`.

The handlers enforce the rules the real backend must keep: members-only actions return 401, a second vote or
upvote returns 409, and bad input returns 422 with field errors. `src/features/klub/api.test.ts` pins that
contract down.

## Security notes

- Every `VITE_*` value is public, so never give a secret a `VITE_` name. `.env` stays out of git.
- The session is an HttpOnly cookie set by the server (`credentials: 'include'`). The only thing in localStorage is the light or dark theme. sessionStorage remembers that this visit has begun (for the intro) and that a page was reloaded after a deploy.
- Prices shown in the builder are previews. The server prices the order.
- Background photos load from `images.unsplash.com` (see "Places and belongings" in `docs/DESIGN_SYSTEM.md`), so the CSP allows it in `img-src`. It is in `connect-src` too, because the mock service worker
  fetches every image again itself. After any CSP change, raise the number in `MOCK_WORKER_URL` (`src/app/startMockApi.ts`).
- `public/_headers` sets the CSP and other security headers for the Cloudflare Workers site. `style-src` allows
  `'unsafe-inline'` because React style attributes need it. Scripts are self-only.
- Production builds ship no source maps and print a self-XSS warning in the console.
- Checkout is disabled until there is a backend.

Before collecting a real waitlist, set `VITE_ENABLE_API_MOCKS=false` and point `VITE_API_BASE_URL` at the real API. With mocks off,
the MSW chunk never loads. You can also delete `public/mockServiceWorker.js`.

See [CONTRIBUTING.md](CONTRIBUTING.md) to add a city, a product or a page.
