import { File } from 'expo-file-system';

import type { MatchFormValues, MatchPhoto, Seat } from '@/features/matches/types/match-form';
import { MAX_PHOTO_BYTES } from '@/features/matches/types/match-form';
import { supabase } from '@/lib/supabase';

export type RoundTable = { tableNo: number; submitted: boolean };

export type TableSeating = { seat: Seat; playerId: string; playerName: string; teamName: string };

export type TableDetail = { seatings: TableSeating[]; submittedAt: string | null };

export type SubmitMatchInput = MatchFormValues & { tournamentId: string; round: number; table: number };

/** Tables drawn for a round, with whether their result is already in. */
export async function getRoundTables(tournamentId: string, round: number): Promise<RoundTable[]> {
  const [seatings, matches] = await Promise.all([
    supabase.from('seatings').select('table_no').eq('tournament_id', tournamentId).eq('round_no', round),
    supabase.from('matches').select('table_no').eq('tournament_id', tournamentId).eq('round_no', round),
  ]);
  if (seatings.error) throw seatings.error;
  if (matches.error) throw matches.error;

  const submitted = new Set(matches.data.map((m) => m.table_no));
  const tableNos = [...new Set(seatings.data.map((s) => s.table_no))].sort((a, b) => a - b);
  return tableNos.map((tableNo) => ({ tableNo, submitted: submitted.has(tableNo) }));
}

export async function getTableDetail(tournamentId: string, round: number, table: number): Promise<TableDetail> {
  const [seatings, match] = await Promise.all([
    supabase
      .from('seatings')
      .select('seat, player_id, players(name, teams(name))')
      .eq('tournament_id', tournamentId)
      .eq('round_no', round)
      .eq('table_no', table)
      .order('seat'),
    supabase
      .from('matches')
      .select('submitted_at')
      .eq('tournament_id', tournamentId)
      .eq('round_no', round)
      .eq('table_no', table)
      .maybeSingle(),
  ]);
  if (seatings.error) throw seatings.error;
  if (match.error) throw match.error;

  return {
    seatings: seatings.data.map((s) => ({
      seat: s.seat,
      playerId: s.player_id,
      playerName: s.players.name,
      teamName: s.players.teams.name,
    })),
    submittedAt: match.data?.submitted_at ?? null,
  };
}

const EXTENSIONS: Record<MatchPhoto['mimeType'], string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

/** Uploads the photo, then submits the table result in one database call (locked afterwards). */
export async function submitMatch({ tournamentId, round, table, results, photo }: SubmitMatchInput) {
  const bytes = await new File(photo.uri).bytes();
  if (bytes.byteLength > MAX_PHOTO_BYTES) {
    throw new MatchError('Ukuran foto maksimal 5 MB. Ambil ulang dengan resolusi lebih kecil.');
  }

  // Unique name: a failed submit can be retried without colliding with the earlier upload.
  // shortcut: a photo uploaded before a failed submit stays in the bucket unreferenced; clean up
  // with a scheduled job if storage use becomes a concern.
  const path = `${tournamentId}/r${round}-t${table}-${Date.now()}.${EXTENSIONS[photo.mimeType]}`;
  const upload = await supabase.storage
    .from('match-photos')
    .upload(path, bytes, { contentType: photo.mimeType, upsert: false });
  if (upload.error) throw new MatchError('Gagal mengunggah foto. Periksa koneksi lalu coba lagi.');

  const { data, error } = await supabase.rpc('submit_match', {
    p_tournament_id: tournamentId,
    p_round_no: round,
    p_table_no: table,
    p_photo_path: path,
    p_results: results.map((r) => ({
      player_id: r.playerId,
      remaining_cards: r.remainingCards,
      ...r.penalties,
      note: r.note,
    })),
  });
  if (error) throw error;
  return data;
}

/** An error whose message is already written for the referee. */
export class MatchError extends Error {}

// Messages raised by submit_match/draw_round are already in Indonesian and safe to show.
const DATABASE_MESSAGE_CODES = new Set(['22023', '42501', '55000', 'P0002']);

export function getMatchErrorMessage(error: unknown): string {
  if (error instanceof MatchError) return error.message;
  if (typeof error === 'object' && error !== null && 'code' in error && 'message' in error) {
    const { code, message } = error as { code: string; message: string };
    if (code === '23505') return 'Hasil meja ini sudah pernah dikirim.';
    if (DATABASE_MESSAGE_CODES.has(code)) return message;
  }
  if (error instanceof Error && /network/i.test(error.message)) {
    return 'Tidak dapat terhubung ke server. Periksa koneksi internet.';
  }
  return 'Terjadi kesalahan. Coba lagi.';
}
