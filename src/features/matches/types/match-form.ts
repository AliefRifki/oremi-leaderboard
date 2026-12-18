import { z } from 'zod';

import type { Database } from '@/types/database';

export type Seat = Database['public']['Enums']['seat_suit'];

export const tableLabel = (tableNo: number) => `Meja ${String(tableNo).padStart(2, '0')}`;

/** Seat order (enum order in the database) = participant number 1-4. */
export const SEATS: Record<Seat, { symbol: string; label: string; red: boolean }> = {
  diamond: { symbol: '♦', label: 'Diamond / Wajik', red: true },
  spade: { symbol: '♠', label: 'Spade / Sekop', red: false },
  heart: { symbol: '♥', label: 'Heart / Hati', red: true },
  club: { symbol: '♣', label: 'Club / Keriting', red: false },
};

const count = z.number().int().min(0);

/** Keys are the match_results column names, so they pass straight through to submit_match. */
const penaltiesSchema = z.object({
  lalai_tutup_kartu_count: count,
  lupa_ceki_count: count,
  salah_banting_count: count,
  telat_buka_3_wajik_count: count,
});
export type PenaltyCounts = z.infer<typeof penaltiesSchema>;

export const PENALTIES: { key: keyof PenaltyCounts; label: string; points: number }[] = [
  { key: 'lalai_tutup_kartu_count', label: 'Lalai menutup / posisi kartu', points: 5 },
  { key: 'lupa_ceki_count', label: 'Lupa menyebut ceki', points: 10 },
  { key: 'salah_banting_count', label: 'Salah banting', points: 5 },
  { key: 'telat_buka_3_wajik_count', label: 'Pembukaan 3♦ terlambat', points: 5 },
];

export const NO_PENALTIES: PenaltyCounts = {
  lalai_tutup_kartu_count: 0,
  lupa_ceki_count: 0,
  salah_banting_count: 0,
  telat_buka_3_wajik_count: 0,
};

// Preview only: the database computes the stored points (match_results generated columns).
// Keep these two in sync with supabase/migrations.
export const basePoints = (remainingCards: number) => (remainingCards === 0 ? 60 : 13 - remainingCards);
export const penaltyPoints = (counts: PenaltyCounts) =>
  PENALTIES.reduce((sum, p) => sum + counts[p.key] * p.points, 0);

export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024; // same limit as the match-photos bucket

export const photoSchema = z.object(
  {
    uri: z.string(),
    mimeType: z.enum(PHOTO_TYPES, { error: 'Format foto harus JPG, PNG, atau WEBP' }),
    fileSize: z.number().max(MAX_PHOTO_BYTES, { error: 'Ukuran foto maksimal 5 MB' }).optional(),
  },
  { error: 'Foto bukti wajib diunggah' },
);
export type MatchPhoto = z.infer<typeof photoSchema>;

export const matchFormSchema = z
  .object({
    results: z
      .array(
        z.object({
          playerId: z.string(),
          remainingCards: z.number({ error: 'Pilih sisa kartu' }).int().min(0).max(13),
          penalties: penaltiesSchema,
          note: z.string().trim().max(300, { error: 'Maksimal 300 karakter' }),
        }),
      )
      .length(4),
    photo: photoSchema,
  })
  .refine((values) => values.results.filter((r) => r.remainingCards === 0).length === 1, {
    error: 'Harus ada tepat 1 peserta WIN di meja ini',
    path: ['results'],
  });

export type MatchFormValues = z.infer<typeof matchFormSchema>;
