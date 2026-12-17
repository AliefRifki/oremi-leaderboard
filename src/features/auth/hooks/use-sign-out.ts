import { useMutation } from '@tanstack/react-query';

import { signOut } from '@/features/auth/services/auth-service';

export function useSignOut() {
  return useMutation({ mutationFn: signOut });
}
