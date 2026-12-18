import { env } from '@/lib/env';
import { supabase } from '@/lib/supabase';

export type ConnectionStatus = {
  auth: boolean;
  database: boolean;
  checkedAt: Date;
};

async function checkAuth(): Promise<void> {
  const response = await fetch(`${env.EXPO_PUBLIC_SUPABASE_URL}/auth/v1/health`, {
    headers: { apikey: env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY },
  });
  if (!response.ok) {
    throw new Error(`Auth service responded with HTTP ${response.status}`);
  }
}

async function checkDatabase(): Promise<void> {
  // Signed-in users always have SELECT on tournaments; RLS may return no rows, but never an error.
  const { error } = await supabase.from('tournaments').select('id').limit(1);
  if (error) {
    throw new Error(`Database check failed: ${error.message}`);
  }
}

/** Throws with a readable message when Supabase Auth or the Data API is unreachable. */
export async function checkConnection(): Promise<ConnectionStatus> {
  await checkAuth();
  await checkDatabase();
  return { auth: true, database: true, checkedAt: new Date() };
}
