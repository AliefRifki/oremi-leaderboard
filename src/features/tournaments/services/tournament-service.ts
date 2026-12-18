import type { TournamentFormValues } from '@/features/tournaments/types/tournament-form';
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

export async function saveTournament(id: string | undefined, values: TournamentFormValues) {
  const { error } = id
    ? await supabase.from('tournaments').update(values).eq('id', id)
    : await supabase.from('tournaments').insert(values);
  if (error) throw error;
}

export async function deleteTournament(id: string) {
  const { error } = await supabase.from('tournaments').delete().eq('id', id);
  if (error) throw error;
}
