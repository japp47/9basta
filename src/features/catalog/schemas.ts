import { z } from 'zod';
import { BAG_COLOUR_IDS, CITY_IDS, PATCH_IDS } from '@/constants/catalog';
import { CHARM_IDS, JAALI_COLOUR_IDS } from '@/constants/jaali';
import { BADGE_TONES, CARD_GROUNDS, PRODUCT_CATEGORY_IDS, PRODUCT_STATUS, SIZE_IDS } from './constants';

export const ProductVisualSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('bag'), colour: z.enum(BAG_COLOUR_IDS), patch: z.enum(PATCH_IDS), showTag: z.boolean() }),
  z.object({ kind: z.literal('jaali'), colour: z.enum(JAALI_COLOUR_IDS), charms: z.array(z.enum(CHARM_IDS)) }),
  z.object({ kind: z.literal('pod'), label: z.string(), tone: z.enum(['ink', 'mitti']) }),
  z.object({ kind: z.literal('patch'), city: z.enum(CITY_IDS) }),
  z.object({ kind: z.literal('tags'), cities: z.array(z.enum(CITY_IDS)).min(1) }),
  z.object({ kind: z.literal('pull') }),
]);

export const ProductSchema = z.object({
  id: z.string(),
  slug: z.string().nullable(),
  category: z.enum(PRODUCT_CATEGORY_IDS),
  name: z.string(),
  description: z.string(),
  /** Rupees. Null when there is no public price yet (upcoming, Klub-only). */
  price: z.number().int().nonnegative().nullable(),
  priceLabel: z.string().optional(),
  status: z.enum(PRODUCT_STATUS),
  badge: z.object({ label: z.string(), tone: z.enum(BADGE_TONES) }).nullable(),
  ground: z.enum(CARD_GROUNDS),
  visual: ProductVisualSchema,
  size: z.enum(SIZE_IDS).nullable(),
  colour: z.enum(BAG_COLOUR_IDS).nullable(),
  cities: z.array(z.enum(CITY_IDS)),
});

export const ProductListSchema = z.array(ProductSchema);

export type Product = z.infer<typeof ProductSchema>;
export type ProductVisual = z.infer<typeof ProductVisualSchema>;
