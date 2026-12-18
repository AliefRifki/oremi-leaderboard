import { z } from 'zod';

export const teamFormSchema = z.object({
  name: z.string().trim().min(1, { error: 'Nama tim/provinsi wajib diisi' }).max(100, { error: 'Maksimal 100 karakter' }),
});

export type TeamFormValues = z.infer<typeof teamFormSchema>;
