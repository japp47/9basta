import { z } from 'zod';

/**
 * The only module that reads import.meta.env.
 * Every value here ends up in the public bundle, so nothing in it may be secret.
 */
const EnvSchema = z.object({
  VITE_API_BASE_URL: z.string().min(1).default('/api'),
  VITE_ENABLE_API_MOCKS: z
    .enum(['true', 'false'])
    .default('true')
    .transform((value) => value === 'true'),
  MODE: z.string(),
  PROD: z.boolean(),
});

const parsed = EnvSchema.parse(import.meta.env);

export const env = {
  apiBaseUrl: parsed.VITE_API_BASE_URL,
  enableApiMocks: parsed.VITE_ENABLE_API_MOCKS,
  /**
   * A public build still on the mock API. Nothing typed into it is saved, and the site has to say so.
   */
  isPreview: parsed.PROD && parsed.VITE_ENABLE_API_MOCKS,
  mode: parsed.MODE,
  isProd: parsed.PROD,
} as const;
