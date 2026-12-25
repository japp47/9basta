import { z } from 'zod';

const PHONE_PATTERN = /^(\+91[\s-]?)?[6-9]\d{9}$/;

/** An email, or a 10-digit Indian mobile number for WhatsApp. */
export const ContactSchema = z
  .string()
  .trim()
  .refine((value) => z.email().safeParse(value).success || PHONE_PATTERN.test(value.replace(/\s/g, '')), {
    message: 'Enter an email, or a 10-digit WhatsApp number.',
  });
