import { SITE_URL, type PageMeta } from '../constants/meta.ts';

function escapeXml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

/**
 * The sitemap Google reads, listing every page that has its own title and share card.
 * Each address matches that page's canonical link, so Google sees one address per page.
 */
export function sitemapXml(pages: readonly PageMeta[], siteUrl: string = SITE_URL): string {
  const urls = pages.map((page) => `  <url>\n    <loc>${escapeXml(siteUrl + page.path)}</loc>\n  </url>`);
  return ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...urls, '</urlset>', ''].join('\n');
}
