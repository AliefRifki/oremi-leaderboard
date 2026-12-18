import { supabase } from '@/lib/supabase';

export type RoundDrawStatus = { round: number; tables: number; submitted: number };

/** Per round: tables drawn and results submitted. Counts only, so no row limit applies. */
export async function getDrawStatus(tournamentId: string, roundCount: number): Promise<RoundDrawStatus[]> {
  const rounds = Array.from({ length: roundCount }, (_, i) => i + 1);
  return Promise.all(
    rounds.map(async (round) => {
      const [tables, matches] = await Promise.all([
        supabase
          .from('seatings')
          .select('*', { count: 'exact', head: true })
          .eq('tournament_id', tournamentId)
          .eq('round_no', round)
          .eq('seat', 'diamond'), // one diamond seat per table
        supabase
          .from('matches')
          .select('*', { count: 'exact', head: true })
          .eq('tournament_id', tournamentId)
          .eq('round_no', round),
      ]);
      if (tables.error) throw tables.error;
      if (matches.error) throw matches.error;
      return { round, tables: tables.count ?? 0, submitted: matches.count ?? 0 };
    }),
  );
}

export async function drawRound(tournamentId: string, round: number) {
  const { error } = await supabase.rpc('draw_round', { p_tournament_id: tournamentId, p_round_no: round });
  if (error) throw error;
}
