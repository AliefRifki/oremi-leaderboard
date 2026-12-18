import type { PlayerFormValues } from '@/features/players/types/player-form';
import { supabase } from '@/lib/supabase';

export type Player = { id: string; name: string; team_id: string };

// shortcut: one request returns at most 1000 rows (Supabase API limit); page with .range() if a
// tournament ever has more players.
export async function listPlayers(tournamentId: string): Promise<Player[]> {
  const { data, error } = await supabase
    .from('players')
    .select('id, name, team_id')
    .eq('tournament_id', tournamentId)
    .order('name');
  if (error) throw error;
  return data;
}

export async function savePlayer(tournamentId: string, id: string | undefined, values: PlayerFormValues) {
  const { error } = id
    ? await supabase.from('players').update(values).eq('id', id)
    : await supabase.from('players').insert({ ...values, tournament_id: tournamentId });
  if (error) throw error;
}

export async function deletePlayer(id: string) {
  const { error } = await supabase.from('players').delete().eq('id', id);
  if (error) throw error;
}

export const PLAYER_ERROR_MESSAGES = {
  '23503': 'Peserta ini sudah masuk undian atau punya hasil, jadi tidak bisa dihapus atau dipindah tim.',
};
