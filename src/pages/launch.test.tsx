import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { ENDPOINTS } from '@/api/endpoints';
import { env } from '@/config/env';
import { HTTP_STATUS } from '@/constants/http';
import { createDb } from '@/mocks/db';
import { createHandlers } from '@/mocks/handlers';
import { LAUNCH_SEED } from '@/mocks/seed';
import { server } from '@/mocks/server';
import { renderRoute } from '@/test/renderRoute';
import { loadSampleData } from '@/test/sampleData';

const CONTACT = 'WhatsApp number or email';
const JOIN = 'Join the waitlist';
/** Sales, members, votes or urgency that nobody has earned yet. */
const UNEARNED = /\d+ sold|\d+ of \d+ left|\d+ left\b|members in \d+ cities|founding spots left|\d+% Klub|[1-9]\d* votes|spots left|closes Sunday|is live|in stock/i;

function main(): HTMLElement {
  return screen.getByRole('main');
}

describe('before Drop 001 opens', () => {
  it.each(['/', '/shop', '/klub', '/bags/jaali-20l', '/bags/core-22l'])('shows no unearned numbers and nothing to buy on %s', async (path) => {
    renderRoute(path);
    await screen.findAllByRole('heading');
    await waitFor(() => expect(document.querySelector('[aria-label^="Loading"], .animate-pulse.rounded-tile')).toBeNull());
    expect(document.body).not.toHaveTextContent(UNEARNED);
    expect(screen.queryByRole('button', { name: /add to bag/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Bag, / })).not.toBeInTheDocument();
  });

  it('puts the Jaali and its waitlist first on the home page', async () => {
    const { user } = renderRoute('/');
    await user.type(await within(await screen.findByRole('main')).findByLabelText(CONTACT), 'asha@example.com');
    await user.click(within(main()).getByRole('checkbox', { name: 'Rocket' }));
    await user.click(within(main()).getByRole('button', { name: JOIN }));
    expect(await screen.findByText("We'll message asha@example.com when Drop 001 opens.")).toBeInTheDocument();
  });

  it('switches the home page between the Jaali and the Core with the arrow keys', async () => {
    const { user } = renderRoute('/');
    const jaali = await screen.findByRole('radio', { name: 'Jaali 20L' });
    expect(jaali).toBeChecked();
    jaali.focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: 'Core 22L' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Core 22L' })).toHaveFocus();
    expect(screen.getByRole('link', { name: 'Design your Core 22L' })).toHaveAttribute('href', '/bags/core-22l?colour=stone');
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: 'Jaali 20L' })).toBeChecked();
    expect(within(main()).getByRole('link', { name: JOIN })).toHaveAttribute('href', '/#waitlist');
  });

  it('does not offer to turn the bag when 3D cannot run', async () => {
    renderRoute('/bags/jaali-20l');
    await screen.findByRole('radio', { name: 'Midnight' });
    expect(screen.queryByText('Drag to turn')).not.toBeInTheDocument();
  });

  it('tells the server which bag was asked for, and counts a contact once', async () => {
    const db = createDb();
    server.resetHandlers(...createHandlers(db));
    const { user, unmount } = renderRoute('/bags/jaali-20l?colour=forest');
    await user.click(await screen.findByRole('checkbox', { name: 'Chai' }));
    await user.type(screen.getByLabelText(CONTACT), '98765 43210');
    await user.click(screen.getByRole('button', { name: JOIN }));
    await screen.findByText(/You're on the waitlist/);
    unmount();

    const second = renderRoute('/bags/jaali-20l?colour=indigo&charm=auto');
    await second.user.type(await screen.findByLabelText(CONTACT), '98765 43210');
    await second.user.click(screen.getByRole('button', { name: JOIN }));
    await screen.findByText(/You're on the waitlist/);
    expect([...db.waitlist.values()]).toEqual([{ contact: '98765 43210', colour: 'indigo', charms: ['auto'] }]);
  });

  it('explains a bad contact, and keeps what was typed when the server fails', async () => {
    const { user } = renderRoute('/bags/jaali-20l');
    const field = await screen.findByLabelText(CONTACT);
    await user.type(field, 'asha@');
    await user.click(screen.getByRole('button', { name: JOIN }));
    expect(field).toHaveAccessibleDescription('Enter an email, or a 10-digit WhatsApp number.');

    server.use(http.post(`${env.apiBaseUrl}${ENDPOINTS.DROP_WAITLIST}`, () => HttpResponse.json({}, { status: HTTP_STATUS.SERVER_ERROR })));
    await user.type(field, 'example.com');
    await user.click(screen.getByRole('button', { name: JOIN }));
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(field).toHaveValue('asha@example.com');
  });

  it('invites the first vote instead of showing a result', async () => {
    renderRoute('/klub');
    expect(await screen.findByText('No votes yet. Yours can be the first.')).toBeInTheDocument();
    expect(screen.queryByRole('progressbar', { name: /% of votes/ })).not.toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Cities on the way' })).toBeInTheDocument();
    expect(screen.queryByText(/^[\d,]+ members$/)).not.toBeInTheDocument();
  });
});

describe('prices', () => {
  it.each([
    ['/bags/core-22l', '₹3,499'],
    ['/bags/jaali-20l', '₹2,499'],
  ])('opens %s at the shop price, with nothing paid already ticked', async (path, price) => {
    renderRoute(path);
    expect(await screen.findByText(price, { selector: '[aria-live]' })).toBeInTheDocument();
    screen.getAllByRole('checkbox').forEach((extra) => expect(extra).not.toBeChecked());
  });

  it('charges once for the set of charms, keeps to three, and survives a tampered link', async () => {
    const { user } = renderRoute('/bags/jaali-20l?colour=<script>&charm=yes');
    expect(await screen.findByRole('radio', { name: 'Midnight' })).toBeChecked();
    expect(screen.getByText('₹2,499', { selector: '[aria-live]' })).toBeInTheDocument();
    for (const name of ['Chai', 'Auto', 'Patang', 'Rocket']) await user.click(screen.getByRole('checkbox', { name }));
    expect(screen.getByText('₹2,999', { selector: '[aria-live]' })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'Chai' })).not.toBeChecked();
    expect(screen.getAllByRole('checkbox', { checked: true })).toHaveLength(3);
  });
});

describe('the shop panel', () => {
  it('goes to the shop page on a click, and opens the panel from its own button', async () => {
    const { user } = renderRoute('/');
    const nav = await screen.findByRole('navigation', { name: 'Main' });
    await user.click(within(nav).getByRole('button', { name: 'Shop menu' }));
    expect(await screen.findByRole('link', { name: 'See the whole shop' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('link', { name: 'See the whole shop' })).not.toBeInTheDocument();
    await user.click(within(nav).getByRole('link', { name: 'Shop' }));
    expect(await screen.findByRole('heading', { level: 1, name: /Shop/ })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'See the whole shop' })).not.toBeInTheDocument();
  });
});

describe('the phone menu', () => {
  it('opens the chat, which has no button of its own on a phone', async () => {
    const { user } = renderRoute('/shop');
    await user.click(await screen.findByRole('button', { name: 'Open menu' }));
    await user.click(within(await screen.findByRole('dialog', { name: 'Menu' })).getByRole('button', { name: 'Ask Gathri' }));
    expect(await screen.findByRole('dialog', { name: 'Ask Gathri' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog', { name: 'Menu' })).not.toBeInTheDocument();
  });
});

describe('when the drop goes live', () => {
  it('sells the Jaali and shows the real count, with no code change', async () => {
    server.resetHandlers(...createHandlers(createDb({ ...LAUNCH_SEED, drop: { ...LAUNCH_SEED.drop, stage: 'live', sold: 12, nextNumber: 13 } })));
    const { user } = renderRoute('/bags/jaali-20l');
    await user.click(await screen.findByRole('button', { name: /Add to bag/ }));
    expect(await within(await screen.findByRole('dialog')).findByText('Midnight')).toBeInTheDocument();
    expect(screen.getByText('288 of 300 left')).toBeInTheDocument();
    expect(screen.queryByLabelText(CONTACT)).not.toBeInTheDocument();
  });

  it('keeps the Core 22L on sale only in its own drop', async () => {
    loadSampleData();
    renderRoute('/bags/core-22l');
    expect(await screen.findByRole('button', { name: /Add to bag/ })).toBeEnabled();
  });
});
