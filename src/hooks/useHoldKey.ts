import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent, type RefObject } from 'react';

/** Shorter than this is a tap. */
export const TAP_MS = 220;
/** A tap on the button holds it for you, for this long. */
export const HELD_FOR_YOU_MS = 3600;
/** The spacebar works from anywhere on the page while this much of the area is on screen. */
const ON_SCREEN = 0.55;
/** What the browser itself scrolls when you press space. */
const PAGE_OF_SCREEN = 0.88;
const SPACE = ' ';

interface HoldKeyOptions {
  /** The spacebar listens while this is in view. */
  area: RefObject<HTMLElement | null>;
  /** Off leaves the spacebar alone. The button still works. */
  isSpaceOn: boolean;
  onHold: () => void;
  onRelease: () => void;
  /** How long a tap on the button holds it for you. */
  heldForYouMs?: number;
}

function isMostlyInView(element: HTMLElement): boolean {
  const { top, bottom, height } = element.getBoundingClientRect();
  const seen = Math.min(bottom, window.innerHeight) - Math.max(top, 0);
  return seen > Math.min(height, window.innerHeight) * ON_SCREEN;
}

/** Marks the button itself, which handles its own keys. */
const OWN_KEY = 'data-hold-key';
const TYPING = 'input, textarea, select, [contenteditable]';

/**
 * Space already means something in a field, in an open dialog, and on a button or link you reached with the keyboard. Those keep it.
 * A button that was only clicked with the mouse still has focus, but nobody expects space to press it again.
 */
function isSpaceFree(area: HTMLElement, wasClicked: boolean): boolean {
  const focused = document.activeElement;
  if (document.querySelector('dialog[open], [role="dialog"]')) return false;
  if (!focused || focused === document.body || focused.id === 'main') return true;
  if (focused.matches(TYPING) || focused.hasAttribute(OWN_KEY)) return false;
  if (area.contains(focused) && focused.getAttribute('role') === 'slider') return true;
  return wasClicked;
}

/**
 * One thing you hold: a button, and the spacebar from anywhere nearby. Let go and it stops.
 * A quick tap of the spacebar still scrolls the page, as it does everywhere else. A quick tap of the button holds it for a few
 * seconds, so nobody has to keep a finger down, and screen readers and switches get the same.
 */
export function useHoldKey({ area, isSpaceOn, onHold, onRelease, heldForYouMs = HELD_FOR_YOU_MS }: HoldKeyOptions) {
  const [isDown, setIsDown] = useState(false);
  const downAt = useRef<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const press = useCallback(() => {
    clearTimeout(timer.current);
    if (downAt.current === null) downAt.current = performance.now();
    setIsDown(true);
    onHold();
  }, [onHold]);

  const letGo = useCallback(() => {
    clearTimeout(timer.current);
    downAt.current = null;
    setIsDown(false);
    onRelease();
  }, [onRelease]);

  const wasTap = () => downAt.current !== null && performance.now() - downAt.current < TAP_MS;

  const holdForYou = useCallback(() => {
    press();
    downAt.current = null;
    timer.current = setTimeout(letGo, heldForYouMs);
  }, [press, letGo, heldForYouMs]);

  const buttonUp = useCallback(() => {
    if (downAt.current === null) return;
    if (wasTap()) holdForYou();
    else letGo();
  }, [holdForYou, letGo]);

  useEffect(() => {
    const host = area.current;
    if (!host || !isSpaceOn) return;
    let isMine = false;
    // Browsers count a clicked button as reached by keyboard from the first key press on, so this keeps its own note.
    let wasClicked = false;
    const onPointer = () => {
      wasClicked = true;
    };
    const down = (event: globalThis.KeyboardEvent) => {
      if (event.key !== SPACE) wasClicked = false;
      if (event.key !== SPACE || event.defaultPrevented || event.shiftKey || event.ctrlKey || event.metaKey || event.altKey) return;
      if (!isMine && (event.repeat || !isMostlyInView(host) || !isSpaceFree(host, wasClicked))) return;
      event.preventDefault();
      if (isMine) return;
      isMine = true;
      press();
    };
    const up = (event: globalThis.KeyboardEvent) => {
      if (event.key !== SPACE || !isMine) return;
      event.preventDefault();
      isMine = false;
      const isTap = wasTap();
      letGo();
      if (isTap) window.scrollBy({ top: window.innerHeight * PAGE_OF_SCREEN, behavior: 'smooth' });
    };
    window.addEventListener('pointerdown', onPointer, true);
    // Before anything else sees it, or a clicked button would press itself again.
    window.addEventListener('keydown', down, true);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('pointerdown', onPointer, true);
      window.removeEventListener('keydown', down, true);
      window.removeEventListener('keyup', up);
      if (isMine) letGo();
    };
  }, [area, isSpaceOn, press, letGo]);

  // Switching tabs or windows swallows the key-up, and the bag would stay open.
  useEffect(() => {
    const stop = () => {
      if (downAt.current !== null || timer.current) letGo();
    };
    window.addEventListener('blur', stop);
    return () => {
      window.removeEventListener('blur', stop);
      clearTimeout(timer.current);
    };
  }, [letGo]);

  const isPressKey = (event: KeyboardEvent) => event.key === SPACE || event.key === 'Enter';
  return {
    isDown,
    isSpaceOn,
    buttonProps: {
      [OWN_KEY]: true,
      onPointerDown: (event: PointerEvent<HTMLButtonElement>) => {
        if (event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        press();
      },
      onPointerUp: buttonUp,
      onPointerCancel: letGo,
      onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => {
        if (!isPressKey(event)) return;
        event.preventDefault();
        if (!event.repeat) press();
      },
      onKeyUp: (event: KeyboardEvent<HTMLButtonElement>) => {
        if (!isPressKey(event)) return;
        event.preventDefault();
        buttonUp();
      },
      // A click with no press before it comes from a screen reader or a switch.
      onClick: (event: MouseEvent<HTMLButtonElement>) => {
        if (event.detail === 0) holdForYou();
      },
      onContextMenu: (event: MouseEvent<HTMLButtonElement>) => event.preventDefault(),
    },
  };
}
