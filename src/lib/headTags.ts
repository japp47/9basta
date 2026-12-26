import { SHARE_CARD, SITE_NAME, SITE_URL, type PageMeta } from '../constants/meta.ts';

function escapeAttribute(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/**
 * The title, description and share tags for one page, as HTML.
 * They are written into the built files because WhatsApp, Instagram and most other link previews never run our JavaScript.
 */
export function headTags(page: PageMeta, siteUrl: string = SITE_URL): string {
  const title = escapeAttribute(page.title);
  const description = escapeAttribute(page.description);
  const url = escapeAttribute(siteUrl + page.path);
  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:image" content="${escapeAttribute(siteUrl + page.card)}" />`,
    `<meta property="og:image:type" content="${SHARE_CARD.type}" />`,
    `<meta property="og:image:width" content="${SHARE_CARD.width}" />`,
    `<meta property="og:image:height" content="${SHARE_CARD.height}" />`,
    `<meta property="og:image:alt" content="${escapeAttribute(page.cardAlt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ].join('\n    ');
}
