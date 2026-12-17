import { focusManager, QueryClient } from '@tanstack/react-query';
import { AppState } from 'react-native';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60, // data is fresh for 1 minute before a background refetch
      retry: 1,
    },
  },
});

// React Native has no window focus event: treat "app returned to foreground" as focus so stale
// queries refetch when a referee switches back to the app. Registered once, at module load.
AppState.addEventListener('change', (status) => {
  focusManager.setFocused(status === 'active');
});
