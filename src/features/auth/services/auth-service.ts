import { isAuthApiError, isAuthRetryableFetchError } from '@supabase/supabase-js';

import type { LoginValues } from '@/features/auth/types/login';
import { supabase } from '@/lib/supabase';

export async function signIn({ email, password }: LoginValues) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data.session;
}

export async function signOut() {
  // 'local' ends the session on this device only, so referees sharing an account on several
  // devices are not all signed out at once.
  const { error } = await supabase.auth.signOut({ scope: 'local' });
  if (error) throw error;
}

/** Maps Supabase auth errors to messages for admins and referees. */
export function getAuthErrorMessage(error: unknown): string {
  if (isAuthApiError(error)) {
    switch (error.code) {
      case 'invalid_credentials':
        return 'Email atau password salah.';
      case 'email_not_confirmed':
        return 'Akun belum dikonfirmasi. Hubungi admin.';
      case 'user_banned':
        return 'Akun ini dinonaktifkan. Hubungi admin.';
      case 'over_request_rate_limit':
        return 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.';
    }
  }
  if (isAuthRetryableFetchError(error)) {
    return 'Tidak dapat terhubung ke server. Periksa koneksi internet.';
  }
  return 'Terjadi kesalahan. Coba lagi.';
}
