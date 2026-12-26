import { screen, waitFor } from '@testing-library/react';
import { headTags } from '@/lib/headTags';
import { renderRoute } from '@/test/renderRoute';
import { DESCRIPTION_MAX, PAGE_META, SITE_NAME, TITLE_MAX } from './meta';

const PAGES = Object.entries(PAGE_META);
/** Only the file names: nothing is loaded. */
const SHARE_CARDS = Object.keys(import.meta.glob('/public/share/*.jpg'));

describe('page titles and descriptions', () => {
  it.each(PAGES)('%s fits in a search result and has its share card', (_id, page) => {
    expect(page.title.length).toBeLessThanOrEqual(TITLE_MAX);
    expect(page.description.length).toBeLessThanOrEqual(DESCRIPTION_MAX);
    expect(page.title).toContain(' | ');
    expect(page.title).toContain(SITE_NAME);
    expect(SHARE_CARDS).toContain(`/public${page.card}`);
  });

  it('gives every page its own title and description', () => {
    expect(new Set(PAGES.map(([, page]) => page.title)).size).toBe(PAGES.length);
    expect(new Set(PAGES.map(([, page]) => page.description)).size).toBe(PAGES.length);
  });
});

describe('headTags', () => {
  it('writes full addresses, which link previews need', () => {
    const html = headTags(PAGE_META.klub, 'https://example.com');
    expect(html).toContain('<link rel="canonical" href="https://example.com/klub" />');
    expect(html).toContain('content="https://example.com/share/klub.jpg"');
  });

  it('escapes text so it cannot break out of a tag', () => {
    const html = headTags({ ...PAGE_META.klub, title: '"><script>x</script>' });
    expect(html).not.toContain('<script>');
  });
});

it.each([PAGE_META.klub, PAGE_META.chhutti, PAGE_META.core, PAGE_META.jaali, PAGE_META.shop, PAGE_META.contact].map((page) => [page.path, page.title]))('%s sets its tab title', async (path, title) => {
  renderRoute(path);
  await waitFor(() => expect(document.title).toBe(title));
  expect(await screen.findByRole('main')).toBeInTheDocument();
});
