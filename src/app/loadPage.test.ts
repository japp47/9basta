import { loadPage } from './loadPage';

const missing = () => Promise.reject(new TypeError('Failed to fetch dynamically imported module'));
const found = () => Promise.resolve('page');

describe('loading a page of the site', () => {
  // A page that opens forgets the last reload, so this is a clean tab.
  beforeEach(() => loadPage(found, vi.fn()));

  it('reloads once when its file is gone after a deploy, then lets the error show', async () => {
    const reload = vi.fn();
    const settled = vi.fn();
    void loadPage(missing, reload).then(settled, settled);
    await vi.waitFor(() => expect(reload).toHaveBeenCalledTimes(1));
    expect(settled).not.toHaveBeenCalled();

    await expect(loadPage(missing, reload)).rejects.toThrow('Failed to fetch');
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('can do it again after the next deploy', async () => {
    const reload = vi.fn();
    void loadPage(missing, reload);
    await vi.waitFor(() => expect(reload).toHaveBeenCalledTimes(1));
    await expect(loadPage(found, reload)).resolves.toBe('page');
    void loadPage(missing, reload);
    await vi.waitFor(() => expect(reload).toHaveBeenCalledTimes(2));
  });

  it('never reloads offline, or when it could not remember having done so', async () => {
    const reload = vi.fn();
    const online = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    await expect(loadPage(missing, reload)).rejects.toThrow();
    online.mockReturnValue(true);
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('denied', 'SecurityError');
    });
    await expect(loadPage(missing, reload)).rejects.toThrow();
    expect(reload).not.toHaveBeenCalled();
  });
});
