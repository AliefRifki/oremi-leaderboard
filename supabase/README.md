# Supabase

This directory holds the local configuration for your Supabase project, along with the migrations, functions, and seed data you add over time. Commit it to version control, but leave out local CLI state such as `.temp/` and any file with secrets, like `functions/.env`.

Run `supabase --help` to see what the CLI can do, or read the [local development guide](https://supabase.com/docs/guides/local-development).

[Supabase](https://supabase.com) is an open source Postgres development platform.

## OREMI Skor

### Workflow migration

```bash
npx supabase login                        # sekali per mesin
npx supabase link --project-ref <ref>     # sekali per clone; ref ada di URL dashboard
npx supabase db push                      # terapkan migration baru ke project
npx supabase gen types typescript --linked > src/types/database.ts
```

Jangan edit migration yang sudah di-push. Perubahan schema selalu lewat migration baru:
`npx supabase migration new <nama>`.

### Membuat akun staff (admin/wasit)

Tidak ada pendaftaran publik. Matikan **Authentication → Sign In / Providers → Allow new users to sign up**
di dashboard. Akun tanpa baris di `profiles` tidak punya akses apa pun.

1. Dashboard → Authentication → Users → **Add user** (email + password, centang auto confirm).
2. SQL Editor:

```sql
insert into public.profiles (id, full_name, role)
select id, 'Nama Lengkap', 'admin'   -- atau 'referee'
from auth.users where email = 'email@contoh.com';
```

### Aturan data

- Undian meja per ronde dilakukan admin lewat RPC `draw_round`. Jumlah peserta harus kelipatan 4, dan satu meja tidak boleh berisi dua peserta dari tim yang sama. Undian bisa diulang selama ronde itu belum punya hasil.
- Hasil per meja dikirim lewat RPC `submit_match`: 4 peserta, tepat 1 WIN, dan foto bukti wajib sudah ada di bucket `match-photos`. Setelah terkirim, hasil tidak bisa diubah atau dihapus dari app.
- Poin dasar dan poin penalti dihitung oleh kolom generated di `match_results`.
- Semua perubahan, termasuk yang dilakukan dari dashboard, tercatat di `private.audit_log` (lihat lewat SQL Editor).

### Test

```bash
npx supabase start      # butuh Docker
npx supabase test db
```
