import { z } from 'zod';
import { ROUTES } from '@/constants/routes';
import { NAME_MAX, NAME_MIN } from '@/features/klub/schemas';

/** The name sits after the #, so it never leaves the two phones: browsers do not send that part to any server. */
const PREFIX = '#proxy=';
/** Letters in any script, with their vowel signs, and spaces. It is shown huge, so nothing else gets through. */
const LETTERS = /^[\p{L}\p{M} ]+$/u;

export const ProxyNameSchema = z
  .string()
  .trim()
  .min(NAME_MIN, `Use at least ${NAME_MIN} letters.`)
  .max(NAME_MAX, `Keep it to ${NAME_MAX} letters.`)
  .regex(LETTERS, 'Just the first name. Letters only.');

export function proxyLink(name: string, origin: string): string {
  return `${origin}${ROUTES.CHHUTTI}${PREFIX}${encodeURIComponent(name)}`;
}

export function proxyMessage(name: string, link: string): string {
  return `${name}, I marked you present at Chhutti. Now you have to show up: ${link}`;
}

const WHATSAPP_SHARE = 'https://wa.me/?text=';
export const whatsAppLink = (message: string): string => `${WHATSAPP_SHARE}${encodeURIComponent(message)}`;

/** The friend's name from the link, or nothing if someone has tampered with it. */
export function readProxy(hash: string): string | undefined {
  if (!hash.startsWith(PREFIX)) return undefined;
  try {
    return ProxyNameSchema.safeParse(decodeURIComponent(hash.slice(PREFIX.length))).data;
  } catch {
    return undefined;
  }
}
