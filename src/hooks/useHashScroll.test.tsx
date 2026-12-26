import { fireEvent, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { useHashScroll } from './useHashScroll';

function Page() {
  useHashScroll();
  return (
    <main id="main">
      <section id="chapters" />
    </main>
  );
}

/** Stands in for the lists above a section arriving and making the page taller. */
function setUp(hash: string) {
  let resized: () => void = () => undefined;
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(callback: () => void) {
        resized = callback;
      }
      observe() {}
      disconnect() {
        resized = () => undefined;
      }
    },
  );
  vi.stubGlobal('requestAnimationFrame', (run: FrameRequestCallback) => {
    run(0);
    return 0;
  });
  let height = 1000;
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(() => height);
  const scroll = vi.mocked(Element.prototype.scrollIntoView);
  render(
    <MemoryRouter initialEntries={[`/klub${hash}`]}>
      <Page />
    </MemoryRouter>,
  );
  const grow = () => {
    height += 500;
    resized();
  };
  return { scroll, grow };
}

describe('links to a section', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('keeps the section in place while the lists above it load', () => {
    const { scroll, grow } = setUp('#chapters');
    expect(scroll).toHaveBeenCalledTimes(1);
    grow();
    expect(scroll).toHaveBeenCalledTimes(2);
  });

  it('lets go as soon as the visitor scrolls', () => {
    const { scroll, grow } = setUp('#chapters');
    fireEvent.wheel(window);
    grow();
    expect(scroll).toHaveBeenCalledTimes(1);
  });

  it('ignores a link nobody could have made', () => {
    expect(setUp('#%').scroll).not.toHaveBeenCalled();
  });
});
