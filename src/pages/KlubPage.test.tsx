import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { ENDPOINTS } from '@/api/endpoints';
import { env } from '@/config/env';
import { HTTP_STATUS } from '@/constants/http';
import { server } from '@/mocks/server';
import { renderRoute } from '@/test/renderRoute';
import { loadSampleData } from '@/test/sampleData';

async function join(user: ReturnType<typeof renderRoute>['user'], name = 'Jas') {
  await user.type(await screen.findByLabelText('Your name or @handle'), name);
  await user.click(screen.getByRole('radio', { name: 'Kanpur' }));
  await user.click(screen.getByRole('button', { name: 'Get my number' }));
  return screen.findByText(/You're #\d+\. Welcome\./);
}

describe('The Klub', () => {
  beforeEach(loadSampleData);

  it('asks visitors to join before voting', async () => {
    renderRoute('/klub');
    const neel = await screen.findByRole('button', { name: /Neel/ });
    expect(neel).toBeDisabled();
    expect(screen.getAllByRole('link', { name: 'Join the Klub' }).length).toBeGreaterThan(0);
  });

  it('shows the field error when the name is empty', async () => {
    const { user } = renderRoute('/klub');
    await user.click(await screen.findByRole('button', { name: 'Get my number' }));
    expect(await screen.findByLabelText('Your name or @handle')).toHaveAccessibleDescription(/.+/);
  });

  it('picks no city for you, and asks for one', async () => {
    const { user } = renderRoute('/klub');
    await user.type(await screen.findByLabelText('Your name or @handle'), 'Jas');
    const cities = screen.getByRole('radiogroup', { name: 'Your city' });
    within(cities).getAllByRole('radio').forEach((city) => expect(city).not.toBeChecked());
    await user.click(screen.getByRole('button', { name: 'Get my number' }));
    expect(cities).toHaveAccessibleDescription('Pick your city.');

    within(cities).getByRole('radio', { name: 'Lucknow' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(within(cities).getByRole('radio', { name: 'Jaipur' })).toBeChecked();
  });

  it('maps a server field error to the name field', async () => {
    const { user } = renderRoute('/klub');
    await user.type(await screen.findByLabelText('Your name or @handle'), 'admin');
    await user.click(screen.getByRole('radio', { name: 'Kanpur' }));
    await user.click(screen.getByRole('button', { name: 'Get my number' }));
    expect(await screen.findByText('That name is taken. Try another.')).toBeInTheDocument();
  });

  it('gives a member number, then lets the member vote once', async () => {
    const { user } = renderRoute('/klub');
    expect(await join(user)).toHaveTextContent('#0643');
    expect(document.activeElement).toHaveTextContent("You're #0643. Welcome.");

    const neel = screen.getByRole('button', { name: /Neel/ });
    await waitFor(() => expect(neel).toBeEnabled());
    await user.click(neel);

    await waitFor(() => expect(screen.getByRole('button', { name: /Neel/ })).toHaveAttribute('aria-pressed', 'true'));
    expect(screen.getByRole('button', { name: /Kesar/ })).toBeDisabled();
    expect(screen.getByText('1,111 votes so far')).toBeInTheDocument();
  });

  it('asks visitors to join before saving a meetup spot', async () => {
    renderRoute('/klub');
    expect(await screen.findAllByRole('link', { name: 'Join to save a spot' })).toHaveLength(5);
    expect(screen.getByRole('button', { name: 'Full' })).toBeDisabled();
  });

  it('saves one meetup spot for a member and shows the new count', async () => {
    const { user } = renderRoute('/klub');
    await join(user);
    const save = await screen.findByRole('button', { name: 'Save a spot: Mistri day: free fixes, live embroidery' });
    expect(screen.getByText('38 of 60 spots left')).toBeInTheDocument();
    await user.click(save);
    expect(await screen.findByText('37 of 60 spots left')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: "✓ You're going" })).toHaveLength(1);
  });

  it('upvotes a build at once and keeps it after the server agrees', async () => {
    const { user } = renderRoute('/klub');
    await join(user);
    const upvote = await screen.findByRole('button', { name: /Upvote Mitti, first, 1,042 upvotes/ });
    await waitFor(() => expect(upvote).toBeEnabled());
    await user.click(upvote);
    expect(await screen.findByRole('button', { name: /Upvote Mitti, first, 1,043 upvotes/ })).toHaveAttribute('aria-pressed', 'true');
  });

  it('rolls an upvote back and says why when the server refuses it', async () => {
    const { user } = renderRoute('/klub');
    await join(user);
    server.use(http.post(`${env.apiBaseUrl}${ENDPOINTS.BUILD_UPVOTES}`, () => HttpResponse.json({}, { status: HTTP_STATUS.CONFLICT })));
    const upvote = await screen.findByRole('button', { name: /Upvote Mitti, first, 1,042 upvotes/ });
    await waitFor(() => expect(upvote).toBeEnabled());
    await user.click(upvote);
    expect(await screen.findByText('That already happened. Refresh to see the latest.')).toBeInTheDocument();
    const restored = await screen.findByRole('button', { name: /Upvote Mitti, first, 1,042 upvotes/ });
    expect(within(restored).queryByText('1,043')).not.toBeInTheDocument();
  });
});
