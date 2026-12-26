import { screen, waitFor, within } from '@testing-library/react';
import { renderRoute } from '@/test/renderRoute';

vi.mock('@/config/env', () => ({ env: { apiBaseUrl: '/api', enableApiMocks: true, isPreview: true, mode: 'test', isProd: true } }));

describe('a public build still on the mock API', () => {
  it('says that nothing is saved, and never claims a place on the list', async () => {
    const { user } = renderRoute('/bags/jaali-20l');
    expect(await screen.findByText('Preview site. Nothing you type here is saved yet.')).toBeInTheDocument();
    await user.type(screen.getByLabelText('WhatsApp number or email'), 'asha@example.com');
    await user.click(screen.getByRole('button', { name: 'Join the waitlist' }));
    expect(await screen.findByText("This is a preview site, so your details weren't saved.")).toBeInTheDocument();
    expect(screen.queryByText(/on the waitlist/)).not.toBeInTheDocument();
  });

  it('hands out no roll number, and lets nobody vote', async () => {
    const { user } = renderRoute('/klub');
    await user.type(await screen.findByLabelText('Your name or @handle'), 'Asha');
    await user.click(screen.getByRole('radio', { name: 'Jaipur' }));
    await user.click(screen.getByRole('button', { name: 'Get my number' }));
    expect(await screen.findByText("This is a preview site, so your name wasn't saved. Roll numbers open with the Klub.")).toBeInTheDocument();
    expect(document.activeElement).toHaveTextContent('follow @9basta.in on Instagram');
    expect(screen.queryByText(/#0001\. Welcome|You're #/)).not.toBeInTheDocument();
    expect(screen.queryByText('Founder')).not.toBeInTheDocument();
    expect(await screen.findByText('Voting opens with the Klub.')).toBeInTheDocument();
    const options = within(screen.getByRole('group', { name: /Drop 002/ })).getAllByRole('button');
    await waitFor(() => options.forEach((option) => expect(option).toBeDisabled()));
  });

  it('says the same on the Chhutti register', async () => {
    const { user } = renderRoute('/klub/chhutti');
    await user.type(await screen.findByLabelText('Your name'), 'Jas');
    await user.type(screen.getByLabelText('WhatsApp number or email'), 'asha@example.com');
    await user.click(screen.getByRole('button', { name: 'Put me on the register' }));
    expect(await screen.findByText("This is a preview site, so your details weren't saved.")).toBeInTheDocument();
    expect(screen.queryByText(/on the Delhi NCR register/)).not.toBeInTheDocument();
  });
});
