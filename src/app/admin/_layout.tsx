import { Stack } from 'expo-router';

import { Colors } from '@/constants/theme';

export default function AdminLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: Colors.maroon },
        headerTintColor: Colors.surface,
        headerTitleStyle: { fontWeight: '800' },
        contentStyle: { backgroundColor: Colors.canvas },
      }}
    />
  );
}
