# OREMI Skor

Aplikasi Android internal untuk admin dan wasit mencatat skor turnamen OREMI.

Stack: Expo SDK 58 · React Native · TypeScript · Expo Router · NativeWind v4 · Supabase · TanStack Query · Zustand · React Hook Form + Zod.

## Prasyarat

- Node.js LTS (22.x) dan npm
- HP Android dengan aplikasi **Expo Go** (Play Store), atau Android Emulator

## Environment

Salin `.env.example` menjadi `.env`, lalu isi dari Supabase Dashboard → Project Settings → API Keys:

```env
EXPO_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

Hanya gunakan **publishable key**. Jangan pernah menaruh secret / `service_role` key di app — semua variabel `EXPO_PUBLIC_` ikut ter-bundle ke APK. Restart `npx expo start` setelah mengubah `.env`.

## Menjalankan

```bash
npm install
npx expo start
```

Scan QR code di terminal dengan Expo Go (HP dan laptop harus di Wi-Fi yang sama).
Jika jaringan memblokir koneksi: `npm i -g @expo/ngrok` lalu `npx expo start --tunnel`.

## Perintah lain

```bash
npx expo lint        # lint
npx tsc --noEmit     # typecheck
npx expo-doctor      # cek konfigurasi & dependency
```

## Struktur

- `src/app/` — routes (Expo Router). `(auth)` untuk login/register, `(tabs)` untuk tab utama.
- `src/features/` — logika bisnis per fitur.
- `src/components/` — komponen UI reusable.
- `src/lib/` — inisialisasi library pihak ketiga (Supabase, Query client).
- `src/stores/` — Zustand store.
- `src/constants/theme.ts` — palet warna OREMI (sinkron dengan `tailwind.config.js`).
