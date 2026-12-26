import { startMockApi } from './startMockApi';

const start = vi.hoisted(() => vi.fn());
vi.mock('@/mocks/browser', () => ({ worker: { start } }));

describe('starting the mock API', () => {
  it('lets the page open when the worker is refused', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    start.mockRejectedValueOnce(new DOMException('denied', 'SecurityError'));
    await expect(startMockApi()).resolves.toBeUndefined();
  });

  it('lets the page open when the worker never answers', async () => {
    vi.useFakeTimers();
    try {
      start.mockReturnValueOnce(new Promise(() => undefined));
      const started = vi.fn();
      void startMockApi().then(started);
      await vi.advanceTimersByTimeAsync(3_000);
      expect(started).not.toHaveBeenCalled();
      await vi.advanceTimersByTimeAsync(1_500);
      expect(started).toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });
});
