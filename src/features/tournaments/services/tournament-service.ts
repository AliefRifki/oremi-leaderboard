import { supabase } from '@/lib/supabase';

export type Tournament = { id: string; name: string; round_count: number };

/** Newest first, so the first entry is the default selection. */
export async function listTournaments(): Promise<Tournament[]> {
  const { data, error } = await supabase
    .from('tournaments')
    .select('id, name, round_count')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}
