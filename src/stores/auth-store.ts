import type { Session } from '@supabase/supabase-js';
import { create } from 'zustand';

type AuthState = {
  session: Session | null;
  /** False until Supabase has restored (or failed to restore) the session from storage. */
  isInitialized: boolean;
  setSession: (session: Session | null) => void;
};

/**
 * Mirror of the Supabase auth session for React components. Written only by `useAuthListener`;
 * Supabase itself stays the source of truth (it persists and refreshes the session).
 */
export const useAuthStore = create<AuthState>()((set) => ({
  session: null,
  isInitialized: false,
  setSession: (session) => set({ session, isInitialized: true }),
}));
