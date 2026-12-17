import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { useSignIn } from '@/features/auth/hooks/use-sign-in';
import { getAuthErrorMessage } from '@/features/auth/services/auth-service';
import { loginSchema, type LoginValues } from '@/features/auth/types/login';

export function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const signIn = useSignIn();
  const { control, handleSubmit } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  // Called without the native event: React Hook Form types it as a DOM event.
  const onSubmit = () => handleSubmit((values) => signIn.mutate(values))();

  return (
    <View className="gap-4">
      {signIn.isError && (
        <Text accessibilityRole="alert" className="rounded-xl bg-red-50 p-3 text-red-800">
          {getAuthErrorMessage(signIn.error)}
        </Text>
      )}

      <Controller
        control={control}
        name="email"
        render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
          <TextField
            label="Email"
            placeholder="nama@contoh.com"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={error?.message}
            autoCapitalize="none"
            autoComplete="email"
            autoCorrect={false}
            keyboardType="email-address"
            textContentType="emailAddress"
            returnKeyType="next"
            editable={!signIn.isPending}
          />
        )}
      />

      <View className="gap-1">
        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
            <TextField
              label="Password"
              placeholder="Password"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={error?.message}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoComplete="current-password"
              textContentType="password"
              returnKeyType="go"
              onSubmitEditing={onSubmit}
              editable={!signIn.isPending}
            />
          )}
        />
        <Pressable
          onPress={() => setShowPassword((current) => !current)}
          accessibilityRole="button"
          hitSlop={8}
          className="self-end py-1">
          <Text className="text-sm font-bold text-maroon">
            {showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
          </Text>
        </Pressable>
      </View>

      <Button label="Masuk" onPress={onSubmit} loading={signIn.isPending} />
    </View>
  );
}
