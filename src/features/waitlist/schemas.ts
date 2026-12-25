import { z } from 'zod';
import { CHARM_IDS, CHARM_SET_SIZE, JAALI_COLOUR_IDS } from '@/constants/jaali';
import { ContactSchema } from '@/lib/contact';

/** The colour and charms are sent too, so the first production run can follow what people asked for. */
export const WaitlistRequestSchema = z.object({
  contact: ContactSchema,
  colour: z.enum(JAALI_COLOUR_IDS),
  charms: z.array(z.enum(CHARM_IDS)).max(CHARM_SET_SIZE),
});
export type WaitlistRequest = z.infer<typeof WaitlistRequestSchema>;

export const WaitlistResponseSchema = z.object({ ok: z.literal(true) });
export type WaitlistResponse = z.infer<typeof WaitlistResponseSchema>;
