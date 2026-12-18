import { z } from 'zod';

export const playerFormSchema = z.object({
  name: z.string().trim().min(1, { error: 'Nama peserta wajib diisi' }).max(100, { error: 'Maksimal 100 karakter' }),
  team_id: z.string({ error: 'Pilih tim / provinsi' }),
});

export type PlayerFormValues = z.infer<typeof playerFormSchema>;
