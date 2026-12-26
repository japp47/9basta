import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import type { Plugin } from 'vite';
import { PAGE_META, type PageMeta } from '../src/constants/meta.ts';
import { headTags } from '../src/lib/headTags.ts';
import { sitemapXml } from '../src/lib/sitemap.ts';

const PLACEHOLDER = '<!--page-meta-->';
const PAGES: readonly PageMeta[] = Object.values(PAGE_META);

/**
 * Gives every page its own HTML file with its own title and share tags: /klub is served from klub.html, and so on.
 * The app inside is the same. Any other address still gets index.html.
 * It also writes sitemap.xml from the same list, so a new page is in the sitemap as soon as it has its tags.
 */
export function pageMeta(): Plugin {
  let outDir = 'dist';
  return {
    name: '9basta-page-meta',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    transformIndexHtml(html, context) {
      const path = context.originalUrl?.split(/[?#]/)[0];
      const page = PAGES.find((candidate) => candidate.path === path) ?? PAGE_META.home;
      if (!html.includes(PLACEHOLDER)) throw new Error(`index.html is missing ${PLACEHOLDER}`);
      return html.replace(PLACEHOLDER, () => headTags(page));
    },
    async closeBundle() {
      const home = await readFile(join(outDir, 'index.html'), 'utf8').catch(() => null);
      if (home === null) return;
      const homeTags = headTags(PAGE_META.home);
      if (!home.includes(homeTags)) throw new Error('The home page tags are missing from the built index.html');
      for (const page of PAGES) {
        if (page.path === PAGE_META.home.path) continue;
        const file = join(outDir, `${page.path}.html`);
        await mkdir(dirname(file), { recursive: true });
        await writeFile(file, home.replace(homeTags, () => headTags(page)));
      }
      await writeFile(join(outDir, 'sitemap.xml'), sitemapXml(PAGES));
    },
  };
}
