# Contributing

9Basta is built with its members, and the code is set up so the common changes are small and hard to get wrong.
Run `npm run check` before you open a pull request. It has to pass.

## Add a city

A city gets a patch, a Gathri motif, a chapter tag and a place in the join form.

1. Add its three-letter id to `CITY_IDS` in `src/constants/catalog.ts`.
2. Add its entry to `CITIES` in the same file: code, name, its Devanagari name, and the patch and tag colours.
3. Run `npm run typecheck`. It fails on every map that still needs the city. Today that is only `GATHRI_MOTIFS`
   in `src/components/brand/gathriParts.tsx`, where you draw the city's motif. Use a landmark or a local craft,
   kept simple enough to read at 28px.
4. Check the patch on the product page in both the 3D bag and the SVG fallback (turn WebGL off in DevTools to see the fallback).

A city still forming a chapter (Hyderabad, Pune and Indore today) lives in the backend's chapters data, not
in `CITY_IDS`. It joins `CITY_IDS` once it reaches 50 backers.

## Add a product

Products come from the API (`GET /products`), validated by `ProductSchema` in `src/features/catalog/schemas.ts`.
While the backend does not exist, add the product to `LAUNCH_SEED` in `src/mocks/seed.ts`. A new category,
status or badge colour goes in the lookup maps in `src/features/catalog/constants.ts`. Those maps are
`Record<Union, …>` types, so the compiler shows you anything you missed.

## Add a page

Add the path to `ROUTES` in `src/constants/routes.ts` and a lazy entry in `src/app/router.tsx`. Put the page in
`src/pages/`. Its data hooks go in the feature they belong to, never in the page.

## House rules

- **Components render, hooks hold logic, `api.ts` files talk to the network.** A component never calls `fetch`.
- **Validate whatever crosses a trust boundary with zod**: API responses, URL params and env. Derive the types from the schemas.
- **No literals in logic.** Routes, endpoints, query keys, prices, limits and colours live in `constants/` or
  the feature's `constants.ts`. Colours come from the Tailwind tokens (`bg-haldi`, `text-mitti`) or `BRAND`.
- **Every async view has loading, empty, error and success states.** Use `Skeleton`, `EmptyState` and `QueryError` from `components/`.
- **The browser is not a security boundary.** Hiding a button is UX. The server must refuse the request too,
  and the mock handlers in `src/mocks/handlers.ts` show what it must refuse.
- **No `innerHTML` or `dangerouslySetInnerHTML`, no `console.log`, and nothing in localStorage.** Lint enforces all three.
- **Motion.** Keep animation for the 3D bag and small hover and press feedback. Anything that loops must stop for
  `prefers-reduced-motion` and for the footer's "Pause animations" toggle (`data-motion="paused"` on `<html>`).
- **Tests.** Test what a person sees and does: query by role or label, click with `user-event`, and run against
  the mock API. `src/test/renderRoute.tsx` renders any route, and `loadSampleData()` fills the mock API with a busy, live site.

## Community content

Member builds, names and chapter names come from members, so treat them as untrusted text. Render them only
through JSX, and keep them to the limits in the schemas (`NAME_MAX`, `BUILD_TITLE_MAX`, `NAME_MAX_LENGTH`).
Moderation and rate limits belong on the server.
