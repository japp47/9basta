import { screen } from '@testing-library/react';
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

  it('says the same on the Chhutti register', async () => {
    const { user } = renderRoute('/klub/chhutti');
    await user.type(await screen.findByLabelText('Your name'), 'Jas');
    await user.type(screen.getByLabelText('WhatsApp number or email'), 'asha@example.com');
    await user.click(screen.getByRole('button', { name: 'Put me on the register' }));
    expect(await screen.findByText("This is a preview site, so your details weren't saved.")).toBeInTheDocument();
    expect(screen.queryByText(/on the Delhi NCR register/)).not.toBeInTheDocument();
  });
});
