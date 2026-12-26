import { act, fireEvent, render, screen } from '@testing-library/react';
import { useRef } from 'react';
import { HELD_FOR_YOU_MS, TAP_MS, useHoldKey } from './useHoldKey';

const onHold = vi.fn();
const onRelease = vi.fn();

function Harness({ isSpaceOn = true }: { isSpaceOn?: boolean }) {
  const area = useRef<HTMLDivElement>(null);
  const { isDown, buttonProps } = useHoldKey({ area, isSpaceOn, onHold, onRelease });
  return (
    <div ref={area}>
      <label>
        Name <input />
      </label>
      <button type="button">Other</button>
      <button type="button" {...buttonProps} aria-label="Bag">
        {isDown ? 'open' : 'shut'}
      </button>
    </div>
  );
}

const space = (target: Element = document.body) => ({
  down: (more = {}) => fireEvent.keyDown(target, { key: ' ', ...more }),
  up: () => fireEvent.keyUp(target, { key: ' ' }),
});
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));

describe('hold key', () => {
  const scrollBy = vi.fn();
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
    vi.stubGlobal('scrollBy', scrollBy);
    // jsdom has no layout. Every element fills the screen.
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, window.innerWidth, window.innerHeight));
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('holds while the spacebar is down and does not scroll', () => {
    render(<Harness />);
    const isDefaultLeft = space().down();
    expect(isDefaultLeft).toBe(false);
    space().down({ repeat: true });
    expect(onHold).toHaveBeenCalledTimes(1);
    wait(TAP_MS + 50);
    expect(onRelease).not.toHaveBeenCalled();
    space().up();
    expect(onRelease).toHaveBeenCalledTimes(1);
    expect(scrollBy).not.toHaveBeenCalled();
  });

  it('still scrolls a page when the spacebar is only tapped', () => {
    render(<Harness />);
    space().down();
    wait(TAP_MS / 2);
    space().up();
    expect(onRelease).toHaveBeenCalledTimes(1);
    expect(scrollBy).toHaveBeenCalledTimes(1);
  });

  it('leaves space alone in a field, with a modifier, and when it is off', () => {
    const { rerender } = render(<Harness />);
    const field = screen.getByLabelText('Name');
    field.focus();
    expect(space(field).down()).toBe(true);
    field.blur();
    expect(space().down({ shiftKey: true })).toBe(true);
    rerender(<Harness isSpaceOn={false} />);
    expect(space().down()).toBe(true);
    expect(onHold).not.toHaveBeenCalled();
  });

  it('is free on a button that was clicked, but not on one reached with the keyboard', () => {
    render(<Harness />);
    const other = screen.getByRole('button', { name: 'Other' });
    other.focus();
    fireEvent.keyDown(other, { key: 'Tab' });
    expect(space(other).down()).toBe(true);
    fireEvent.pointerDown(other);
    expect(space(other).down()).toBe(false);
    expect(onHold).toHaveBeenCalledTimes(1);
  });

  it('holds it for you after a tap on the button, or a click from a screen reader', () => {
    render(<Harness />);
    const button = screen.getByRole('button', { name: 'Bag' });
    fireEvent.keyDown(button, { key: 'Enter' });
    fireEvent.keyUp(button, { key: 'Enter' });
    expect(button).toHaveTextContent('open');
    wait(HELD_FOR_YOU_MS);
    expect(button).toHaveTextContent('shut');
    fireEvent.click(button, { detail: 0 });
    expect(button).toHaveTextContent('open');
    wait(HELD_FOR_YOU_MS);
    expect(button).toHaveTextContent('shut');
  });

  it('lets go when the window loses focus', () => {
    render(<Harness />);
    space().down();
    fireEvent.blur(window);
    expect(screen.getByRole('button', { name: 'Bag' })).toHaveTextContent('shut');
  });
});
