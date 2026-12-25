import { createBrowserRouter } from 'react-router';
import { ROUTES } from '@/constants/routes';
import { RootLayout } from './RootLayout';
import { RouteError } from './RouteError';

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
          { index: true, lazy: async () => ({ Component: (await import('@/pages/HomePage')).HomePage }) },
          { path: ROUTES.SHOP, lazy: async () => ({ Component: (await import('@/pages/ShopPage')).ShopPage }) },
          { path: ROUTES.PRODUCT, lazy: async () => ({ Component: (await import('@/pages/ProductPage')).ProductPage }) },
          { path: ROUTES.KLUB, lazy: async () => ({ Component: (await import('@/pages/KlubPage')).KlubPage }) },
          { path: ROUTES.CHHUTTI, handle: { ground: 'night' }, lazy: async () => ({ Component: (await import('@/pages/ChhuttiPage')).ChhuttiPage }) },
          { path: '*', lazy: async () => ({ Component: (await import('@/pages/NotFoundPage')).NotFoundPage }) },
        ],
      },
    ],
  },
];

export const router = createBrowserRouter(routes);
