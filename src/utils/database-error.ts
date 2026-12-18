/** An error whose message is already written for the user. */
export class AppError extends Error {}

// Raised by our own RPCs (submit_match, draw_round) with Indonesian messages that are safe to show.
const RPC_MESSAGE_CODES = new Set(['22023', '55000', 'P0002']);

const DEFAULT_MESSAGES: Record<string, string> = {
  '42501': 'Akun ini tidak punya izin untuk tindakan ini.',
  '23505': 'Data yang sama sudah ada.',
  '23503': 'Tidak bisa diubah atau dihapus karena masih dipakai data lain.',
};

/** Maps Supabase/Postgres errors to a message for admins and referees. */
export function getDatabaseErrorMessage(error: unknown, messages: Record<string, string> = {}): string {
  if (error instanceof AppError) return error.message;
  if (typeof error === 'object' && error !== null && 'code' in error && 'message' in error) {
    const { code, message } = error as { code: string; message: string };
    const known = messages[code] ?? DEFAULT_MESSAGES[code];
    if (known) return known;
    if (RPC_MESSAGE_CODES.has(code)) return message;
  }
  if (error instanceof Error && /network/i.test(error.message)) {
    return 'Tidak dapat terhubung ke server. Periksa koneksi internet.';
  }
  return 'Terjadi kesalahan. Coba lagi.';
}
