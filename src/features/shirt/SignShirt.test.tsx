import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FIRST_NOTES, NOTE_MAX, toLines, toPoint, writeNote } from './ink';
import { SignShirt } from './SignShirt';

describe('signing the shirt', () => {
  it('writes typed words, and undoes them', async () => {
    const user = userEvent.setup();
    render(<SignShirt />);
    expect(screen.getByRole('button', { name: 'Undo' })).toBeDisabled();
    await user.type(screen.getByLabelText('Or type it'), 'Still your bench partner');
    await user.click(screen.getByRole('button', { name: 'Write it' }));
    expect(screen.getByRole('status')).toHaveTextContent('“Still your bench partner” is on the shirt.');
    expect(screen.getByLabelText('Or type it')).toHaveValue('');
    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.getByRole('button', { name: 'Undo' })).toBeDisabled();
  });

  it('ignores an empty note', async () => {
    const user = userEvent.setup();
    render(<SignShirt />);
    await user.type(screen.getByLabelText('Or type it'), '   {Enter}');
    expect(screen.getByRole('button', { name: 'Undo' })).toBeDisabled();
  });

  it('keeps a line drawn by hand, and only from the finger that started it', () => {
    render(<SignShirt />);
    const shirt = screen.getByRole('img', { name: /white school shirt/ });
    fireEvent.pointerUp(shirt, { pointerId: 2 });
    expect(screen.getByRole('button', { name: 'Undo' })).toBeDisabled();
    fireEvent.pointerDown(shirt, { pointerId: 1, button: 0 });
    fireEvent.pointerMove(shirt, { pointerId: 1 });
    fireEvent.pointerUp(shirt, { pointerId: 1 });
    expect(screen.getByRole('button', { name: 'Undo' })).toBeEnabled();
  });

  it('leaves a finger to scroll the page until you ask to sign with it', async () => {
    const user = userEvent.setup();
    render(<SignShirt />);
    const shirt = screen.getByRole('img', { name: /white school shirt/ });
    const undo = screen.getByRole('button', { name: 'Undo' });
    const stroke = () => {
      for (const send of [fireEvent.pointerDown, fireEvent.pointerMove, fireEvent.pointerUp]) send(shirt, { pointerId: 1, button: 0, pointerType: 'touch' });
    };
    stroke();
    expect(undo).toBeDisabled();
    expect(shirt).not.toHaveClass('touch-none');

    await user.click(screen.getByRole('button', { name: 'Sign with your finger' }));
    expect(shirt).toHaveClass('touch-none');
    stroke();
    expect(undo).toBeEnabled();

    await user.click(screen.getByRole('button', { name: 'Done signing' }));
    expect(shirt).not.toHaveClass('touch-none');
  });

  it('changes pens with the arrow keys', async () => {
    const user = userEvent.setup();
    render(<SignShirt />);
    screen.getByRole('radio', { name: 'Blue pen' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: 'Black pen' })).toBeChecked();
  });
});

describe('ink', () => {
  it('stays on the shirt', () => {
    const box = { left: 100, top: 50, width: 400, height: 200 } as DOMRect;
    expect(toPoint(300, 150, box)).toEqual({ x: 0.5, y: 0.5 });
    expect(toPoint(0, 900, box)).toEqual({ x: 0, y: 1 });
  });

  it('gives every typed note a place on the front, however many there are', () => {
    for (let i = 0; i < 15; i += 1) {
      const note = writeNote('x', 'blue', i);
      expect(note.x).toBeGreaterThan(0.33);
      expect(note.x).toBeLessThan(0.7);
    }
  });

  it('breaks a long note near its middle, and never inside a word', () => {
    expect(toLines('Miss you')).toEqual(['Miss you']);
    expect(toLines('Still your bench partner')).toEqual(['Still your', 'bench partner']);
    expect(toLines('Supercalifragilistic')).toEqual(['Supercalifragilistic']);
  });

  it('starts with notes short enough to type yourself', () => {
    for (const note of FIRST_NOTES) expect(note.text.length).toBeLessThanOrEqual(NOTE_MAX);
  });
});
