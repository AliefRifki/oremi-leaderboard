import { ActivityIndicator, Pressable, Text, type PressableProps } from 'react-native';

import { Colors } from '@/constants/theme';

type ButtonProps = Omit<PressableProps, 'children'> & {
  label: string;
  variant?: 'primary' | 'outline';
  loading?: boolean;
};

export function Button({ label, variant = 'primary', loading = false, disabled, ...props }: ButtonProps) {
  const isPrimary = variant === 'primary';
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      className={`min-h-[50px] flex-row items-center justify-center gap-2 rounded-xl px-4 active:opacity-80 ${
        isPrimary ? 'bg-maroon' : 'border border-maroon bg-white'
      } ${isDisabled ? 'opacity-50' : ''}`}
      {...props}>
      {loading && <ActivityIndicator color={isPrimary ? Colors.surface : Colors.maroon} />}
      <Text className={`text-base font-bold ${isPrimary ? 'text-white' : 'text-maroon'}`}>{label}</Text>
    </Pressable>
  );
}
