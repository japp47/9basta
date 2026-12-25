import { matchPath, useLocation } from 'react-router';
import { ROUTES } from '@/constants/routes';
import type { ChatPage } from './content';

const ROUTE_PAGE: ReadonlyArray<[string, ChatPage]> = [
  [ROUTES.SHOP, 'shop'],
  [ROUTES.PRODUCT, 'product'],
  [ROUTES.KLUB, 'klub'],
];

export function useChatPage(): ChatPage {
  const { pathname } = useLocation();
  return ROUTE_PAGE.find(([pattern]) => matchPath(pattern, pathname))?.[1] ?? 'home';
}
