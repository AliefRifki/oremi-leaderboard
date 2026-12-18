import { router } from 'expo-router';
import { Alert, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { useSignOut } from '@/features/auth/hooks/use-sign-out';
import { ConnectionStatusCard } from '@/features/connection/components/connection-status-card';
import { getAuthErrorMessage } from '@/features/auth/services/auth-service';
import { useMyProfile } from '@/features/profile/hooks/use-my-profile';
import { useAuthStore } from '@/stores/auth-store';

export default function ProfileScreen() {
  const email = useAuthStore((state) => state.session?.user.email);
  const signOut = useSignOut();
  const profile = useMyProfile().data;

  const confirmSignOut = () => {
    Alert.alert('Keluar', 'Keluar dari akun ini?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Keluar',
        style: 'destructive',
        onPress: () =>
          signOut.mutate(undefined, {
            onError: (error) => Alert.alert('Gagal keluar', getAuthErrorMessage(error)),
          }),
      },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <View className="m-4 gap-4 rounded-2xl border border-line bg-white p-5">
        <Text className="text-lg font-extrabold text-maroon">Profil</Text>
        <View className="gap-1">
          <Text className="text-sm font-bold text-muted">Masuk sebagai</Text>
          <Text className="text-base text-ink">{profile?.full_name ?? email ?? '-'}</Text>
          <Text className="text-sm text-muted">
            {profile ? `${email} · ${profile.role === 'admin' ? 'Admin' : 'Wasit'}` : 'Akun belum diberi akses. Hubungi admin.'}
          </Text>
        </View>
        {profile?.role === 'admin' ? <Button label="Kelola turnamen" onPress={() => router.push('/admin')} /> : null}
        <Button label="Keluar" variant="outline" onPress={confirmSignOut} loading={signOut.isPending} />
      </View>

      {/* Diagnostic for development only; not shown in APK/AAB builds. */}
      {__DEV__ ? <ConnectionStatusCard /> : null}
    </SafeAreaView>
  );
}
