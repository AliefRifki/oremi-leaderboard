import { KeyboardAvoidingView, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LoginForm } from '@/features/auth/components/login-form';

export default function LoginScreen() {
  return (
    <SafeAreaView className="flex-1 bg-canvas">
      <KeyboardAvoidingView behavior="padding" className="flex-1">
        <ScrollView
          contentContainerClassName="flex-grow justify-center p-4"
          keyboardShouldPersistTaps="handled">
          <View className="mb-4 items-center rounded-2xl bg-maroon px-5 py-6">
            <Text className="text-3xl font-extrabold tracking-widest text-white">OREMI</Text>
            <Text className="mt-1 text-xs font-bold tracking-wider text-white/90">
              SISTEM INPUT SKOR KOMPETISI
            </Text>
            <View className="mt-3 h-1 w-12 rounded-full bg-gold" />
          </View>

          <View className="gap-4 rounded-2xl border border-line bg-white p-5">
            <View className="gap-1">
              <Text className="text-lg font-extrabold text-maroon">Masuk</Text>
              <Text className="text-muted">Khusus admin dan wasit turnamen.</Text>
            </View>
            <LoginForm />
          </View>

          <Text className="mt-4 text-center text-sm text-muted">
            Akun dibuat oleh admin. Lupa password? Hubungi admin turnamen.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
