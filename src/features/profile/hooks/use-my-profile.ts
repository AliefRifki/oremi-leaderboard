import { useQuery } from '@tanstack/react-query';

import { getMyProfile } from '@/features/profile/services/profile-service';
import { useAuthStore } from '@/stores/auth-store';

export function useMyProfile() {
  const userId = useAuthStore((state) => state.session?.user.id);
  return useQuery({
    queryKey: ['my-profile', userId],
    queryFn: () => getMyProfile(userId!),
    enabled: userId !== undefined,
    staleTime: Infinity, // a role changes rarely; it is refetched on the next sign-in
  });
}
