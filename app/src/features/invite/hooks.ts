import { useQuery } from '@tanstack/react-query';

import { fetchProfileByUsername } from './api';

export function useProfileByUsername(username: string | null) {
  return useQuery({
    queryKey: ['invite', 'profile', username],
    queryFn: () => fetchProfileByUsername(username as string),
    enabled: username !== null,
  });
}
