import { z } from 'zod';

export const tournamentFormSchema = z.object({
  name: z.string().trim().min(1, { error: 'Nama turnamen wajib diisi' }).max(100, { error: 'Maksimal 100 karakter' }),
  round_count: z.number().int().min(1).max(20),
});

export type TournamentFormValues = z.infer<typeof tournamentFormSchema>;
