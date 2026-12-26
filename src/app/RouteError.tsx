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
  const isOffline = !navigator.onLine;
  return (
    <PageError
      title={isOffline ? 'You are offline' : 'Something broke'}
      body={isOffline ? 'Check your connection, then refresh this page.' : 'This page did not open. Refresh it, and if that does not help, go back to the home page.'}
      onRefresh={() => window.location.reload()}
    />
  );
}
