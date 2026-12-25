import { screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { ENDPOINTS } from '@/api/endpoints';
import { env } from '@/config/env';
import { HTTP_STATUS } from '@/constants/http';
import { PHOTO_CREDITS } from '@/features/chhutti/photos';
import { server } from '@/mocks/server';
import { renderRoute } from '@/test/renderRoute';

const PAGE = '/klub/chhutti';

async function fillIn(user: ReturnType<typeof renderRoute>['user'], { name = 'Jas', contact = 'asha@example.com' } = {}) {
  await user.type(await screen.findByLabelText('Your name'), name);
  await user.type(screen.getByLabelText('WhatsApp number or email'), contact);
  await user.click(screen.getByRole('button', { name: 'Put me on the register' }));
}

describe('Chhutti, the run club', () => {
  it('says what it is, when and where, before anything moves', async () => {
    renderRoute(PAGE);
    expect(await screen.findByRole('heading', { level: 1, name: 'Chhutti, the run club that works like school' })).toBeInTheDocument();
    expect(screen.getByText(/Sundays, 4 pm, in Delhi NCR and Jaipur/)).toBeInTheDocument();
  });

  it('lists the Sunday in order', async () => {
    renderRoute(PAGE);
    const sunday = await screen.findByRole('region', { name: 'How a Sunday goes' });
    expect(within(sunday).getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual(['The bell', 'Attendance', 'The run', 'Tiffin and games', 'The Desk Rave']);
  });

  it('shows what is in each photo, and says who took them', async () => {
    renderRoute(PAGE);
    expect(await screen.findByRole('img', { name: /raised hand wearing the black Chhutti band, in front of a crowd/ })).toBeInTheDocument();
    const credits = screen.getByRole('region', { name: 'Photos' });
    expect(credits).toHaveTextContent('none of these are from Chhutti');
    PHOTO_CREDITS.forEach(({ by, page }) => {
      expect(credits).toHaveTextContent(by);
      expect(within(credits).getAllByRole('link').map((link) => link.getAttribute('href'))).toContain(page);
    });
  });

  it('carries the city you picked into the form', async () => {
    const { user } = renderRoute(PAGE);
    await user.click(await screen.findByRole('link', { name: "I'm in Jaipur" }));
    expect(screen.getByRole('radio', { name: 'Jaipur' })).toBeChecked();
  });

  it('carries who you are from the reasons into the form', async () => {
    const { user } = renderRoute(PAGE);
    const why = await screen.findByRole('region', { name: /shouted their name till they came down/ });
    await user.click(within(why).getByRole('radio', { name: 'Working' }));
    expect(within(why).getByText('Could you look at my CV for two minutes?')).toBeInTheDocument();
    const form = screen.getByRole('region', { name: 'Hands up. Get your band.' });
    expect(within(form).getByRole('radio', { name: 'Working' })).toBeChecked();
  });

  it('plays the Desk Rave house by house, and can always be stopped', async () => {
    const { user } = renderRoute(PAGE);
    const room = await screen.findByRole('region', { name: 'No DJ. Just desks.' });
    await user.click(within(room).getByRole('button', { name: /Chai house/ }));
    expect(within(room).getByRole('button', { name: /Chai house/ })).toHaveAttribute('aria-pressed', 'true');
    expect(within(room).getByText('3 more houses to go.')).toBeInTheDocument();
    await user.click(within(room).getByRole('button', { name: 'Bring in all four' }));
    expect(within(room).getByText('Full class. Wait for it.')).toBeInTheDocument();
    await user.click(within(room).getByRole('button', { name: 'Stop' }));
    within(room).getAllByRole('button', { name: /house/ }).forEach((pad) => expect(pad).toHaveAttribute('aria-pressed', 'false'));
  });

  it('plays a round of Raja Mantri Chor Sipahi to the end, then deals again', async () => {
    const { user } = renderRoute(PAGE);
    const game = await screen.findByRole('group', { name: 'Raja Mantri Chor Sipahi' });
    await user.click(within(game).getByRole('button', { name: 'Chit 2, folded' }));
    // As the Mantri you still have to guess. Any folded chit ends the round.
    const folded = within(game).queryAllByRole('button', { name: /folded, held by/ })[0];
    if (folded) await user.click(folded);
    expect(within(game).getByRole('button', { name: /^You: (Raja|Mantri|Sipahi|Chor)$/ })).toBeDisabled();
    await user.click(within(game).getByRole('button', { name: 'Deal again' }));
    expect(within(game).getByRole('button', { name: 'Chit 2, folded' })).toBeEnabled();
  });

  it('greets a friend who came through a proxy link, and signs them up by name', async () => {
    renderRoute(`${PAGE}#proxy=Rohan`);
    expect(await screen.findByRole('link', { name: 'Present!' })).toBeInTheDocument();
    expect(screen.getByText(/^Rohan, a friend marked you present/)).toBeInTheDocument();
    expect(screen.getByLabelText('Your name')).toHaveValue('Rohan');
  });

  it('shares a proxy on WhatsApp, but only for a plain name', async () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    const { user } = renderRoute(PAGE);
    const field = await screen.findByLabelText("Friend's first name");
    await user.type(field, 'x.com/a');
    await user.click(screen.getByRole('button', { name: 'Send on WhatsApp' }));
    expect(field).toHaveAccessibleDescription('Just the first name. Letters only.');
    expect(open).not.toHaveBeenCalled();
    await user.clear(field);
    await user.type(field, 'Rohan');
    await user.click(screen.getByRole('button', { name: 'Send on WhatsApp' }));
    expect(new URL(String(open.mock.calls[0]?.[0])).searchParams.get('text')).toContain('/klub/chhutti#proxy=Rohan');
  });

  it('puts you on the register', async () => {
    const { user } = renderRoute(PAGE);
    await user.click(await screen.findByRole('radio', { name: 'Jaipur' }));
    await fillIn(user);
    expect(await screen.findByText('Present!')).toBeInTheDocument();
    expect(screen.getByText("Jas, you're on the Jaipur register. We'll message asha@example.com before the first bell.")).toBeInTheDocument();
  });

  it('explains what is wrong next to each field, and sends nothing', async () => {
    const { user } = renderRoute(PAGE);
    await fillIn(user, { name: 'J', contact: 'nope' });
    expect(screen.getByLabelText('Your name')).toHaveAccessibleDescription('Use at least 2 characters.');
    expect(screen.getByLabelText('WhatsApp number or email')).toHaveAccessibleDescription('Enter an email, or a 10-digit WhatsApp number.');
    expect(screen.queryByText('Present!')).not.toBeInTheDocument();
  });

  it('keeps what you typed when the server fails', async () => {
    server.use(http.post(`${env.apiBaseUrl}${ENDPOINTS.CHHUTTI_REGISTER}`, () => HttpResponse.json({}, { status: HTTP_STATUS.SERVER_ERROR })));
    const { user } = renderRoute(PAGE);
    await fillIn(user);
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.getByLabelText('Your name')).toHaveValue('Jas');
  });

  it('is reachable from the Klub page, and only this page is dark', async () => {
    const { user } = renderRoute('/klub');
    const link = await screen.findByRole('link', { name: 'Go to Chhutti' });
    expect(document.querySelector('header [data-ground]')).toHaveAttribute('data-ground', 'cream');
    await user.click(link);
    expect(await screen.findByRole('heading', { level: 1, name: /Chhutti/ })).toBeInTheDocument();
    expect(document.querySelector('header [data-ground]')).toHaveAttribute('data-ground', 'night');
  });

  it('is introduced on the home page, which stays light and says whose photos they are', async () => {
    const { user } = renderRoute('/');
    const teaser = within(await screen.findByRole('region', { name: 'Chhutti, our Sunday run club' }));
    expect(teaser.getByText('Remember the last bell?')).toBeInTheDocument();
    expect(teaser.getByText(/Sundays at 4\s?pm, in Delhi NCR and Jaipur/)).toBeInTheDocument();
    expect(teaser.getByText(/these are other people's photos/)).toBeInTheDocument();
    expect(teaser.getByRole('link', { name: 'Photo credits' })).toHaveAttribute('href', '/klub/chhutti#photo-credits');
    expect(teaser.getByRole('link', { name: 'Put me on the register' })).toHaveAttribute('href', '/klub/chhutti#roll-call');
    expect(screen.getByRole('link', { name: 'Run with us on Sundays' })).toHaveAttribute('href', '/klub/chhutti');
    expect(document.querySelector('header [data-ground]')).toHaveAttribute('data-ground', 'cream');
    await user.click(teaser.getByRole('link', { name: 'Go to Chhutti' }));
    expect(await screen.findByRole('heading', { level: 1, name: /Chhutti/ })).toBeInTheDocument();
  });
});
