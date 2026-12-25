import { z } from 'zod';
import { JoinRequestSchema } from '@/features/klub/schemas';
import { ContactSchema } from '@/lib/contact';
import { RUN_CITY_IDS } from './constants';
import { STAGE_OF_LIFE_IDS } from './reasons';

/** Same name rules as the Klub, so the name on the register can become the name on the roll number. */
export const RegisterRequestSchema = z.object({
  name: JoinRequestSchema.shape.name,
  contact: ContactSchema,
  city: z.enum(RUN_CITY_IDS),
  /** Used to seat people next to someone at a different point in life. */
  stage: z.enum(STAGE_OF_LIFE_IDS),
});
export type RegisterRequest = z.infer<typeof RegisterRequestSchema>;

export const RegisterResponseSchema = z.object({ ok: z.literal(true) });
export type RegisterResponse = z.infer<typeof RegisterResponseSchema>;
