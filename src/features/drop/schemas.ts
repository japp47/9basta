import { z } from 'zod';

export const DropSchema = z.object({
  id: z.string(),
  number: z.string(),
  productName: z.string(),
  size: z.number().int().positive(),
  sold: z.number().int().nonnegative(),
  klubEarlyHours: z.number().int().nonnegative(),
  /** The next bag number a buyer gets. */
  nextNumber: z.number().int().positive(),
});

export type Drop = z.infer<typeof DropSchema>;
