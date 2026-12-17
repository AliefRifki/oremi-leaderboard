import { env } from '@/lib/env';
import { supabase } from '@/lib/supabase';

export type ConnectionStatus = {
  auth: boolean;
  database: boolean;
  checkedAt: Date;
};

// A table that intentionally does not exist. PostgREST answers PGRST205 ("table not found")
// only after the API key was accepted and the database schema cache was read, which proves the
// Data API and Postgres are reachable without needing any real table yet.
const PROBE_TABLE = '__connection_probe__';
const TABLE_NOT_FOUND = 'PGRST205';

async function checkAuth(): Promise<void> {
  const response = await fetch(`${env.EXPO_PUBLIC_SUPABASE_URL}/auth/v1/health`, {
    headers: { apikey: env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY },
  });
  if (!response.ok) {
    throw new Error(`Auth service responded with HTTP ${response.status}`);
  }
}

async function checkDatabase(): Promise<void> {
  const { error } = await supabase.from(PROBE_TABLE).select('*').limit(1);
  if (error && error.code !== TABLE_NOT_FOUND) {
    throw new Error(`Database check failed: ${error.message}`);
  }
}

/** Throws with a readable message when Supabase Auth or the Data API is unreachable. */
export async function checkConnection(): Promise<ConnectionStatus> {
  await checkAuth();
  await checkDatabase();
  return { auth: true, database: true, checkedAt: new Date() };
}
