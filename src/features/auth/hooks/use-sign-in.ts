import { useMutation } from '@tanstack/react-query';

import { signIn } from '@/features/auth/services/auth-service';

/** Navigation after success is handled by the route guards in the root layout. */
export function useSignIn() {
  return useMutation({ mutationFn: signIn });
}
