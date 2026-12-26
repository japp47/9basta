import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { RouteError } from './RouteError';

function Broken(): never {
  throw new Error('boom');
}

function renderBroken() {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const router = createMemoryRouter([{ path: '/', element: <Broken />, errorElement: <RouteError /> }]);
  render(<RouterProvider router={router} />);
}

describe('a page that did not open', () => {
  it('can be refreshed, or left', () => {
    renderBroken();
    expect(screen.getByRole('heading', { name: 'Something broke' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Refresh the page' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to the home page' })).toHaveAttribute('href', '/');
  });

  it('says so when the connection is the problem', () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    renderBroken();
    expect(screen.getByRole('heading', { name: 'You are offline' })).toBeInTheDocument();
  });
});
