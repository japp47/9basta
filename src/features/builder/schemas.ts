import { z } from 'zod';
import { ADDON_IDS, BAG_COLOUR_IDS, NAME_MAX_LENGTH, PATCH_IDS } from '@/constants/catalog';

/** Embroidery accepts Latin letters, digits and spaces: what the machine can stitch. */
export const EMBROIDERY_PATTERN = /[^A-Za-z0-9 ]/g;

export function cleanEmbroidery(raw: string): string {
  return raw.replace(EMBROIDERY_PATTERN, '').slice(0, NAME_MAX_LENGTH).toUpperCase();
}

export const BuildConfigSchema = z.object({
  colour: z.enum(BAG_COLOUR_IDS),
  patch: z.enum(PATCH_IDS),
  name: z.string().transform(cleanEmbroidery),
  addons: z.array(z.enum(ADDON_IDS)),
});

export type BuildConfig = z.infer<typeof BuildConfigSchema>;

/** Nothing paid is picked for you: the page opens at the shop price and only goes up when you add something. */
export const DEFAULT_BUILD: BuildConfig = { colour: 'ink', patch: 'none', name: '', addons: [] };
