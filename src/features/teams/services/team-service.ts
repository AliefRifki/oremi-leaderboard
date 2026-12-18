import type { TeamFormValues } from '@/features/teams/types/team-form';
import { supabase } from '@/lib/supabase';

export type Team = { id: string; name: string };

export async function listTeams(tournamentId: string): Promise<Team[]> {
  const { data, error } = await supabase
    .from('teams')
    .select('id, name')
    .eq('tournament_id', tournamentId)
    .order('name');
  if (error) throw error;
  return data;
}

export async function saveTeam(tournamentId: string, id: string | undefined, values: TeamFormValues) {
  const { error } = id
    ? await supabase.from('teams').update(values).eq('id', id)
    : await supabase.from('teams').insert({ ...values, tournament_id: tournamentId });
  if (error) throw error;
}

export async function deleteTeam(id: string) {
  const { error } = await supabase.from('teams').delete().eq('id', id);
  if (error) throw error;
}

export const TEAM_ERROR_MESSAGES = {
  '23505': 'Nama tim/provinsi ini sudah ada di turnamen ini.',
  '23503': 'Tim ini masih punya peserta. Hapus atau pindahkan pesertanya dulu.',
};
