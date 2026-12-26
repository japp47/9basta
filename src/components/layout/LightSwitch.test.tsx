import { screen } from '@testing-library/react';
import { routes } from '@/app/router';
import { LIGHTS_ON_LINE } from '@/constants/copy';
import { THEME_STORAGE_KEY } from '@/constants/theme';
import { useThemeStore } from '@/hooks/useTheme';
import { renderRoute } from '@/test/renderRoute';

const theme = () => document.documentElement.dataset.theme;
const findSwitch = () => screen.findByRole('switch', { name: 'Dark theme' });
const EARLY_SCRIPT = Object.values(import.meta.glob<string>('/public/theme.js', { query: '?raw', import: 'default', eager: true }))[0] ?? '';

describe('light switch', () => {
  it('is dark on a first visit', async () => {
    renderRoute('/');
    expect(await findSwitch()).toBeChecked();
    expect(theme()).toBe('dark');
  });

  it('turns the lights on and back out, and remembers the choice', async () => {
    const save = vi.spyOn(Storage.prototype, 'setItem');
    const { user } = renderRoute('/');
    const lights = await findSwitch();
    await user.click(lights);
    expect(lights).not.toBeChecked();
    expect(theme()).toBe('light');
    expect(save).toHaveBeenLastCalledWith(THEME_STORAGE_KEY, 'light');
    expect(await screen.findByText(LIGHTS_ON_LINE)).toBeInTheDocument();
    await user.keyboard('{Enter}');
    expect(theme()).toBe('dark');
    expect(save).toHaveBeenLastCalledWith(THEME_STORAGE_KEY, 'dark');
  });

  it('still works when the browser refuses storage', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('denied', 'SecurityError');
    });
    const { user } = renderRoute('/');
    await user.click(await findSwitch());
    expect(theme()).toBe('light');
  });

  it.each(['/shop', '/klub', '/bags/jaali-20l', '/bags/core-22l', '/nowhere'])('works on %s', async (path) => {
    useThemeStore.setState({ theme: 'light' });
    renderRoute(path);
    expect(await findSwitch()).not.toBeChecked();
    expect(theme()).toBe('light');
  });

  it('leaves Chhutti as it was', async () => {
    useThemeStore.setState({ theme: 'dark' });
    renderRoute('/klub/chhutti');
    await screen.findByRole('main');
    expect(theme()).toBe('light');
    expect(screen.queryByRole('switch', { name: 'Dark theme' })).not.toBeInTheDocument();
  });

  it('starts dark before the app loads on every page except the ones that are always black', () => {
    const pages = routes[0]?.children[0]?.children ?? [];
    const black = pages.filter((page) => 'handle' in page && page.handle?.ground === 'night').map((page) => ('path' in page ? page.path : '/'));
    const listed = /\[([^\]]+)\]\.includes/.exec(EARLY_SCRIPT)?.[1]?.split(',').map((path) => path.trim().replaceAll("'", ''));
    expect(listed).toEqual(black);
    expect(EARLY_SCRIPT).toContain(THEME_STORAGE_KEY);
  });
});
