import { PAGE_META, SITE_URL } from '@/constants/meta';
import { headTags } from './headTags';
import { sitemapXml } from './sitemap';

const PAGES = Object.values(PAGE_META);

describe('sitemapXml', () => {
  it('lists every page once, at the same address as its canonical link', () => {
    const xml = sitemapXml(PAGES);
    for (const page of PAGES) {
      const url = `${SITE_URL}${page.path}`;
      expect(xml.split(`<loc>${url}</loc>`)).toHaveLength(2);
      expect(headTags(page)).toContain(`<link rel="canonical" href="${url}" />`);
    }
  });

  it('escapes characters that would break the XML', () => {
    const xml = sitemapXml([{ ...PAGE_META.home, path: '/a?b=1&c=<2>' }], 'https://example.test');
    expect(xml).toContain('<loc>https://example.test/a?b=1&amp;c=&lt;2&gt;</loc>');
  });
});
