import '../global.css';

import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { useAuthListener } from '@/features/auth/hooks/use-auth-listener';
import { useMyProfile } from '@/features/profile/hooks/use-my-profile';
import { queryClient } from '@/lib/query-client';
import { useAuthStore } from '@/stores/auth-store';

// Keep the splash screen up until the stored session has been restored, so a signed-in user
// never sees the login screen flash on launch.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useAuthListener();
  const isInitialized = useAuthStore((state) => state.isInitialized);

  useEffect(() => {
    if (isInitialized) SplashScreen.hide();
  }, [isInitialized]);

  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style="dark" />
      <RootNavigator />
    </QueryClientProvider>
  );
}

/** Separate component so it can use queries (it renders inside QueryClientProvider). */
function RootNavigator() {
  const isSignedIn = useAuthStore((state) => state.session !== null);
  const isAdmin = useMyProfile().data?.role === 'admin';

  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* Client-side guards only decide which screens show; data access is enforced by RLS. */}
      <Stack.Protected guard={isSignedIn} redirectTo="(auth)">
        <Stack.Screen name="(tabs)" />
      </Stack.Protected>
      <Stack.Protected guard={isSignedIn && isAdmin} redirectTo="(tabs)">
        <Stack.Screen name="admin" />
      </Stack.Protected>
      <Stack.Protected guard={!isSignedIn} redirectTo="(tabs)">
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
    </Stack>
  );
}
