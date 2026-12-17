import { useEffect } from 'react';

import { queryClient } from '@/lib/query-client';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/stores/auth-store';

/**
 * Keeps `useAuthStore` in sync with Supabase. The first event (INITIAL_SESSION) arrives once the
 * persisted session has been read from storage, which marks auth as initialized.
 * Mount once, in the root layout.
 */
export function useAuthListener() {
  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      useAuthStore.getState().setSession(session);
      if (event === 'SIGNED_OUT') {
        // Never show one user's cached data to the next user of the same device.
        queryClient.clear();
      }
    });
    return () => subscription.unsubscribe();
  }, []);
}
