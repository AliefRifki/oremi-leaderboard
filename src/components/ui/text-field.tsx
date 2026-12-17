import { Text, TextInput, View, type TextInputProps } from 'react-native';

import { Colors } from '@/constants/theme';

type TextFieldProps = TextInputProps & {
  label: string;
  error?: string;
};

export function TextField({ label, error, ...props }: TextFieldProps) {
  return (
    <View className="gap-1.5">
      <Text className="text-sm font-bold text-ink">{label}</Text>
      <TextInput
        placeholderTextColor={Colors.muted}
        accessibilityLabel={label}
        className={`min-h-[50px] rounded-xl border bg-white px-4 text-base text-ink ${
          error ? 'border-red-600' : 'border-line'
        }`}
        {...props}
      />
      {error ? <Text className="text-sm text-red-700">{error}</Text> : null}
    </View>
  );
}
