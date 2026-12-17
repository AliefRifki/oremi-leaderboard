import { z } from 'zod';

/**
 * Public (client-side) environment variables. Expo inlines EXPO_PUBLIC_* at build time, so each
 * variable must be referenced as a literal `process.env.EXPO_PUBLIC_...` expression.
 */
const envSchema = z.object({
  EXPO_PUBLIC_SUPABASE_URL: z.url({ error: 'EXPO_PUBLIC_SUPABASE_URL must be a valid URL' }),
  EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z
    .string()
    .min(1, 'EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY is empty')
    .refine((key) => !key.startsWith('sb_secret_'), {
      error: 'A Supabase SECRET key was provided. Use the publishable key (sb_publishable_...).',
    }),
});

const parsed = envSchema.safeParse({
  EXPO_PUBLIC_SUPABASE_URL: process.env.EXPO_PUBLIC_SUPABASE_URL,
  EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
});

if (!parsed.success) {
  const issues = parsed.error.issues.map((issue) => `- ${issue.message}`).join('\n');
  throw new Error(`Invalid environment configuration. Check your .env file:\n${issues}`);
}

export const env = parsed.data;
