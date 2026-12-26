import { createBrowserRouter, createPath } from 'react-router';
import { ROUTES } from '@/constants/routes';
import { loadPage } from './loadPage';
import { RootLayout } from './RootLayout';
import { RouteError } from './RouteError';

/** Reloads at the page being opened. The address bar still shows the one before it until the new page is ready. */
function reload(): void {
  const next = router.state.navigation.location;
  if (next && createPath(next) !== createPath(window.location)) window.location.assign(createPath(next));
  else window.location.reload();
}

/** Each page is its own chunk; three.js only loads with the pages that show the 3D bag. */
export const routes = [
  {
    path: ROUTES.HOME,
    element: <RootLayout />,
    errorElement: <RouteError />,
    children: [
      {
        errorElement: <RouteError />,
        children: [
          { index: true, lazy: async () => ({ Component: (await loadPage(() => import('@/pages/HomePage'), reload)).HomePage }) },
          { path: ROUTES.SHOP, lazy: async () => ({ Component: (await loadPage(() => import('@/pages/ShopPage'), reload)).ShopPage }) },
          { path: ROUTES.PRODUCT, lazy: async () => ({ Component: (await loadPage(() => import('@/pages/ProductPage'), reload)).ProductPage }) },
          { path: ROUTES.KLUB, lazy: async () => ({ Component: (await loadPage(() => import('@/pages/KlubPage'), reload)).KlubPage }) },
          { path: ROUTES.CHHUTTI, handle: { ground: 'night' }, lazy: async () => ({ Component: (await loadPage(() => import('@/pages/ChhuttiPage'), reload)).ChhuttiPage }) },
          { path: ROUTES.CONTACT, lazy: async () => ({ Component: (await loadPage(() => import('@/pages/ContactPage'), reload)).ContactPage }) },
          { path: '*', lazy: async () => ({ Component: (await loadPage(() => import('@/pages/NotFoundPage'), reload)).NotFoundPage }) },
        ],
      },
    ],
  },
];

export const router = createBrowserRouter(routes);
