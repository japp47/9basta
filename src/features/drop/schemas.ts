import { z } from 'zod';

/** waitlist: nothing can be bought yet. live: the numbered bags are on sale. */
export const DROP_STAGES = ['waitlist', 'live'] as const;
export type DropStage = (typeof DROP_STAGES)[number];

export const DropSchema = z.object({
  id: z.string(),
  number: z.string(),
  stage: z.enum(DROP_STAGES),
  /** The bag this drop sells. */
  productSlug: z.string(),
  productName: z.string(),
  size: z.number().int().positive(),
  sold: z.number().int().nonnegative(),
  klubEarlyHours: z.number().int().nonnegative(),
  /** The next bag number a buyer gets. */
  nextNumber: z.number().int().positive(),
});

export type Drop = z.infer<typeof DropSchema>;
