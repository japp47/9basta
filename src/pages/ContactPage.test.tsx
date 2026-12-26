import { screen, within } from '@testing-library/react';
import { renderRoute } from '@/test/renderRoute';

describe('reaching us', () => {
  it('gives the same address and Instagram in the footer and on the contact page', async () => {
    const { user } = renderRoute('/shop');
    const footer = within(await screen.findByRole('contentinfo'));
    expect(footer.getByRole('link', { name: 'team@9basta.in' })).toHaveAttribute('href', 'mailto:team@9basta.in');
    expect(footer.getByRole('link', { name: '@9basta.in' })).toHaveAttribute('href', 'https://www.instagram.com/9basta.in/');

    await user.click(footer.getByRole('link', { name: 'Contact us' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Write to us.' })).toBeInTheDocument();
    const page = within(screen.getByRole('main'));
    expect(page.getByRole('link', { name: 'team@9basta.in' })).toHaveAttribute('href', 'mailto:team@9basta.in');
    expect(page.getByRole('link', { name: '@9basta.in' })).toHaveAttribute('rel', expect.stringContaining('noopener'));
  });

  it('is in the phone menu, which closes behind it', async () => {
    const { user } = renderRoute('/shop');
    await user.click(await screen.findByRole('button', { name: 'Open menu' }));
    await user.click(within(await screen.findByRole('dialog', { name: 'Menu' })).getByRole('link', { name: 'Contact us' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Write to us.' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog', { name: 'Menu' })).not.toBeInTheDocument();
  });

  it('starts the letter the visitor sees, about what they picked', async () => {
    const { user } = renderRoute('/contact');
    await user.click(await screen.findByRole('radio', { name: 'Chhutti run club' }));
    expect(screen.getByText('With due respect, I beg to state that I have a question about the Chhutti run club:')).toBeInTheDocument();

    const mail = new URL(screen.getByRole('link', { name: 'Finish it in my mail app' }).getAttribute('href') ?? '');
    expect(mail.pathname).toBe('team@9basta.in');
    expect(mail.searchParams.get('subject')).toBe('Question about the Chhutti run club');
    expect(mail.searchParams.get('body')).toMatch(/^Respected 9Basta,\r\n\r\nWith due respect, I beg to state that I have a question about the Chhutti run club:/);
  });
});
