import { isRouteErrorResponse, useRouteError } from 'react-router';
import { PageError } from '@/components/feedback/PageError';
import { LostProperty } from '@/features/belongings/LostProperty';
import { HTTP_STATUS } from '@/constants/http';
import { logger } from '@/lib/logger';

export function RouteError() {
  const error = useRouteError();
  if (isRouteErrorResponse(error) && error.status === HTTP_STATUS.NOT_FOUND) {
    return <LostProperty />;
  }
  logger.error('Route crashed', error);
  return <PageError title="Something broke" body="This page hit an error on our side. Go back home and try again." />;
}
