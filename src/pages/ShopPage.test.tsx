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

  it('hangs every bag on a hook, each with its own next step', async () => {
    renderRoute('/shop');
    const hooks = within(await screen.findByRole('list', { name: 'Bags' }));
    expect(await hooks.findByRole('link', { name: /^Jaali 20L.*Join the waitlist$/ })).toHaveAttribute('href', '/bags/jaali-20l');
    expect(hooks.getByRole('link', { name: /^Core 22L, Neem.*Design yours$/ })).toHaveAttribute('href', '/bags/core-22l?colour=neem');
    expect(hooks.getByRole('link', { name: /^Commute 18L.*Vote on its colour$/ })).toHaveAttribute('href', '/klub#vote');
  });

  it('lists the bags with everything else under All', async () => {
    renderRoute('/shop');
    expect(await screen.findByRole('heading', { level: 3, name: 'Core 22L' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Jaali 20L' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Tech Pod' })).toBeInTheDocument();
    expect(screen.getByText(`${screen.getAllByRole('article').length} items`)).toBeInTheDocument();
  });

  it('offers the waitlist only for the Jaali, which is the only one there is', async () => {
    renderRoute('/shop');
    await screen.findByRole('heading', { level: 3, name: 'Jaali 20L' });
    const cards = screen.getAllByRole('article');
    const card = (name: string) => within(cards.find((item) => within(item).queryByRole('heading', { name })) ?? document.body);
    expect(card('Jaali 20L').getByRole('link', { name: 'Join the waitlist' })).toHaveAttribute('href', '/bags/jaali-20l');
    for (const name of ['Tech Pod', 'Shift Pod', 'Lucknow city patch']) {
      expect(card(name).getByText('Not on sale yet')).toBeInTheDocument();
      expect(card(name).queryByRole('link')).not.toBeInTheDocument();
    }
    expect(card('Commute 18L').getByRole('link', { name: 'Vote on its colour' })).toHaveAttribute('href', '/klub#vote');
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
