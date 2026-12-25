# 9Basta web

The 9Basta storefront and the Klub, its community. One backpack (the Core 22L) sold in numbered drops of
300, built by members: they share builds, upvote them, vote on the next drop and start city chapters.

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
    bag3d/        the 3D Core 22L (procedural model, textures, turntable, fallback)
    builder/      colour / patch / name / add-ons, pricing, shareable build URLs
    catalog/      products, shop filters
    community/    member builds, upvotes, sharing a build
    klub/         joining, member card, the live vote, city chapters
    drop/         the numbered drop counter
    cart/         in-memory cart
    gathri-chat/  the Gathri helper drawer
  components/   shared UI (ui/), brand art (brand/), layout, error and empty states
  api/          fetch client, endpoint templates, AppError
  constants/    routes, catalogue data, prices, colours, HTTP codes
  config/env.ts the only place env is read (validated)
  mocks/        seed data, in-memory db, MSW handlers
  test/         test setup and render helper
design-reference/  the original static HTML mockups, kept for reference
```

## The 3D bag

`features/bag3d` builds the Core 22L from primitives, so it needs no model files: rounded boxes, a weave bump
map, a front-pocket texture (the city patch's Gathri and the embroidered name) and a city tag on a damped
pendulum. It shows in the home hero and on the product builder, and updates live as you change the build.

- It loads in its own chunk (about 270 KB gzip), only on pages that show it.
- If WebGL is missing, or the scene throws, the SVG illustration takes its place.
- Off screen it stops rendering. With reduced motion, or after "Pause animations" in the footer, it stops moving.
- The canvas is a slider for screen readers and keyboards: arrow keys turn it, and Front, Side and Back jump to a view.

## Mock API

`VITE_ENABLE_API_MOCKS=true` starts the MSW service worker before the app renders. The seed data in
`src/mocks/seed.ts` is placeholder content (member counts, votes, builds, products): replace it before anything
is published.

The handlers enforce the rules the real backend must keep: members-only actions return 401, a second vote or
upvote returns 409, and bad input returns 422 with field errors. `src/features/klub/api.test.ts` pins that
contract down.

## Security notes

- Every `VITE_*` value is public. Never put a secret in `.env`.
- The session is an HttpOnly cookie set by the server (`credentials: 'include'`). Nothing is stored in localStorage.
- Prices shown in the builder are previews. The server prices the order.
- `public/_headers` sets the CSP and other security headers for Netlify or Cloudflare Pages. `style-src` allows
  `'unsafe-inline'` because React style attributes need it. Scripts are self-only.
- Production builds ship no source maps and print a self-XSS warning in the console.
- Checkout is disabled until there is a backend.

Before launch, set `VITE_ENABLE_API_MOCKS=false` and point `VITE_API_BASE_URL` at the real API. With mocks off,
the MSW chunk never loads. You can also delete `public/mockServiceWorker.js`.

See [CONTRIBUTING.md](CONTRIBUTING.md) to add a city, a product or a page.
