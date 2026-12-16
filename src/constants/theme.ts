/**
 * OREMI brand palette, taken from the existing "OREMI - Input Skor Kompetisi" web UI.
 * Use NativeWind classes (bg-maroon, text-ink, ...) for styling; use these values only
 * where an API needs a raw color (navigation bars, tab bars, status bar, etc.).
 * Keep in sync with tailwind.config.js.
 */
export const Colors = {
  maroon: '#741b2b',
  maroonDark: '#54121e',
  gold: '#d6b36a',
  ink: '#262326',
  muted: '#6f6870',
  line: '#e9e3e4',
  canvas: '#f5f3f2',
  surface: '#ffffff',
} as const;
