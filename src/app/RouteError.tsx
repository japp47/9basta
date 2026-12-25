import { isRouteErrorResponse, useRouteError } from 'react-router';
import { PageError } from '@/components/feedback/PageError';
import { HTTP_STATUS } from '@/constants/http';
import { logger } from '@/lib/logger';

export function RouteError() {
  const error = useRouteError();
  if (isRouteErrorResponse(error) && error.status === HTTP_STATUS.NOT_FOUND) {
    return <PageError title="Page not found" body="This page is not in the bag. Head back home and start from the drop." />;
  }
  logger.error('Route crashed', error);
  return <PageError title="Something broke" body="This page hit an error on our side. Go back home and try again." />;
}
