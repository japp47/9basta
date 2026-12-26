/** public/intro.js runs before the app, so these tests run the file itself in an empty page. */
const app = () => document.getElementById('root');
const intro = () => document.getElementById('intro');
const video = () => intro()?.querySelector('video');

async function openPage(path: string): Promise<void> {
  window.history.replaceState(null, '', path);
  vi.resetModules();
  // @ts-expect-error A plain script without types.
  await import('../../public/intro.js');
}

describe('the intro on the home page', () => {
  let play: ReturnType<typeof vi.fn<() => Promise<void>>>;

  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    document.body.innerHTML = '<div id="root"></div>'; // eslint-disable-line no-restricted-syntax -- a fixed string that stands in for index.html
    window.sessionStorage.clear();
    play = vi.fn(() => Promise.resolve());
    HTMLMediaElement.prototype.play = play;
    URL.createObjectURL = vi.fn(() => 'blob:intro');
    URL.revokeObjectURL = vi.fn();
    Element.prototype.animate = vi.fn(() => ({ finished: Promise.resolve() }) as unknown as Animation);
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response('film'))));
  });

  afterEach(() => {
    document.body.replaceChildren();
    window.history.replaceState(null, '', '/');
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('plays once a visit, not again after a refresh', async () => {
    await openPage('/');
    await vi.waitFor(() => expect(play).toHaveBeenCalledTimes(1));
    expect(video()?.muted).toBe(true);
    intro()?.remove();
    await openPage('/');
    expect(intro()).toBeNull();
  });

  it.each(['/shop', '/bags/jaali-20l', '/#waitlist'])('stays away from somebody who came for %s', async (path) => {
    await openPage(path);
    expect(intro()).toBeNull();
    await openPage('/');
    expect(intro()).toBeNull();
  });

  it('never plays for a visitor who asked for less motion', async () => {
    vi.mocked(window.matchMedia).mockImplementation((query) => ({ matches: query.includes('reduce') }) as MediaQueryList);
    await openPage('/');
    expect(intro()).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });

  it('waits on its last picture until the page behind it is there', async () => {
    await openPage('/');
    video()?.dispatchEvent(new Event('ended'));
    await vi.advanceTimersByTimeAsync(1000);
    expect(intro()).not.toBeNull();
    app()?.append(document.createElement('h1'));
    await vi.waitFor(() => expect(intro()).toBeNull());
  });

  it('gives a late video more time while the page is late too, but not for ever', async () => {
    vi.mocked(fetch).mockReturnValue(new Promise(() => undefined));
    await openPage('/');
    await vi.advanceTimersByTimeAsync(5000);
    expect(intro()).not.toBeNull();
    await vi.advanceTimersByTimeAsync(4500);
    await vi.waitFor(() => expect(intro()).toBeNull());
  });

  it.each([
    ['a tap', () => intro()?.click()],
    ['the Skip button', () => intro()?.querySelector('button')?.click()],
    ['a key', () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }))],
    ['a scroll', () => intro()?.dispatchEvent(new WheelEvent('wheel', { cancelable: true }))],
  ])('ends with %s', async (_name, act) => {
    await openPage('/');
    act();
    await vi.waitFor(() => expect(intro()).toBeNull());
  });

  it.each([
    ['is missing', () => vi.mocked(fetch).mockResolvedValue(new Response(null, { status: 404 }))],
    ['may not play', () => play.mockRejectedValue(new DOMException('Low power', 'NotAllowedError'))],
    ['never arrives', () => vi.mocked(fetch).mockReturnValue(new Promise(() => undefined))],
  ])('gets out of the way of a finished page when the video %s', async (_name, breakIt) => {
    breakIt();
    app()?.append(document.createElement('h1'));
    await openPage('/');
    await vi.advanceTimersByTimeAsync(2600);
    await vi.waitFor(() => expect(intro()).toBeNull());
  });
});
