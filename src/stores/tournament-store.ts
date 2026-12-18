import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

type TournamentState = {
  /** Tournament chosen by the user; null = use the newest one. */
  selectedId: string | null;
  select: (id: string) => void;
};

/** Persisted so a referee does not have to pick the tournament again after reopening the app. */
export const useTournamentStore = create<TournamentState>()(
  persist(
    (set) => ({
      selectedId: null,
      select: (id) => set({ selectedId: id }),
    }),
    { name: 'selected-tournament', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
