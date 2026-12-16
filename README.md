# OREMI Skor

Aplikasi Android internal untuk admin dan wasit mencatat skor turnamen OREMI.

Stack: Expo SDK 58 · React Native · TypeScript · Expo Router · NativeWind v4 · Supabase · TanStack Query · Zustand · React Hook Form + Zod.

## Prasyarat

- Node.js LTS (22.x) dan npm
- HP Android dengan aplikasi **Expo Go** (Play Store), atau Android Emulator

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
