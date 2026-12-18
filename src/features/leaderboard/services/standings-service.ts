import { supabase } from '@/lib/supabase';

export type StandingsKind = 'players' | 'teams';

export type Standing = {
  id: string;
  rank: number;
  name: string;
  /** Team name for a player; player count for a team. */
  detail: string;
  totalPoints: number;
  wins: number;
  penaltyPoints: number;
};

// View columns are typed nullable by the type generator; the views never return null for these.
export async function getStandings(tournamentId: string, kind: StandingsKind): Promise<Standing[]> {
  if (kind === 'players') {
    const { data, error } = await supabase
      .from('player_standings')
      .select('player_id, rank, name, team_name, total_points, wins, penalty_points')
      .eq('tournament_id', tournamentId)
      .order('rank')
      .order('name');
    if (error) throw error;
    return data.map((row) => ({
      id: row.player_id ?? '',
      rank: row.rank ?? 0,
      name: row.name ?? '',
      detail: row.team_name ?? '',
      totalPoints: row.total_points ?? 0,
      wins: row.wins ?? 0,
      penaltyPoints: row.penalty_points ?? 0,
    }));
  }

  const { data, error } = await supabase
    .from('team_standings')
    .select('team_id, rank, name, player_count, total_points, wins, penalty_points')
    .eq('tournament_id', tournamentId)
    .order('rank')
    .order('name');
  if (error) throw error;
  return data.map((row) => ({
    id: row.team_id ?? '',
    rank: row.rank ?? 0,
    name: row.name ?? '',
    detail: `${row.player_count ?? 0} peserta`,
    totalPoints: row.total_points ?? 0,
    wins: row.wins ?? 0,
    penaltyPoints: row.penalty_points ?? 0,
  }));
}
