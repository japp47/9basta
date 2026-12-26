import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { PackIt } from './PackIt';

const show = () =>
  render(
    <MemoryRouter>
      <PackIt model={{ kind: 'jaali', colour: 'midnight', charms: [] }} />
    </MemoryRouter>,
  );

describe('packing the bag', () => {
  it('takes things one at a time, says what is in, and offers the waitlist when it is packed', async () => {
    const user = userEvent.setup();
    show();
    expect(screen.queryByRole('link', { name: 'Join the waitlist' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Put in: laptop' }));
    expect(screen.getByText('Laptop. Three to go.')).toBeInTheDocument();
    for (const name of ['notebook', 'calculator', 'samosa']) await user.click(screen.getByRole('button', { name: `Put in: ${name}` }));
    expect(screen.getByText('Packed.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Join the waitlist' })).toBeInTheDocument();
  });

  it('works with the keyboard alone, and never loses your place', async () => {
    const user = userEvent.setup();
    show();
    screen.getByRole('button', { name: 'Put in: laptop' }).focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'Put in: notebook' })).toHaveFocus();
    await user.keyboard('{Enter}{Enter}{Enter}');
    expect(screen.getByRole('button', { name: 'Pack another' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(screen.getByText('Office commute')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Put in: tiffin' })).toBeInTheDocument();
  });
});
