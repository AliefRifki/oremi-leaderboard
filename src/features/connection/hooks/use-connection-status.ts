import { useQuery } from '@tanstack/react-query';

import { checkConnection } from '@/features/connection/services/check-connection';

export function useConnectionStatus() {
  return useQuery({
    queryKey: ['connection-status'],
    queryFn: checkConnection,
    retry: false, // surface configuration errors immediately
  });
}
