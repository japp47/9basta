import { screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { ENDPOINTS } from '@/api/endpoints';
import { env } from '@/config/env';
import { HTTP_STATUS } from '@/constants/http';
import { server } from '@/mocks/server';
import { renderRoute } from '@/test/renderRoute';

describe('Shop', () => {
  it('lists products from the API', async () => {
    renderRoute('/shop');
    expect(await screen.findByText(/^\d+ items$/)).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 3 }).length).toBeGreaterThan(0);
  });

  it('shows an empty state with a way out when filters match nothing', async () => {
    const { user } = renderRoute('/shop?category=tags&colour=neem&size=30L');
    expect(await screen.findByText('Nothing matches')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(screen.queryByText('Nothing matches')).not.toBeInTheDocument();
  });

  it('survives a tampered URL', async () => {
    renderRoute('/shop?category=<script>&colour=violet');
    expect(await screen.findByRole('heading', { level: 1, name: 'Shop' })).toBeInTheDocument();
  });

  it('explains a failed load and offers a retry', async () => {
    server.use(http.get(`${env.apiBaseUrl}${ENDPOINTS.PRODUCTS}`, () => HttpResponse.json({}, { status: HTTP_STATUS.SERVER_ERROR })));
    renderRoute('/shop');
    const alert = await screen.findByRole('alert');
    expect(within(alert).getByText('The shop did not load')).toBeInTheDocument();
    expect(within(alert).getByRole('button', { name: /try again/i })).toBeInTheDocument();
  });
});
