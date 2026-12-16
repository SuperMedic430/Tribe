import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useSession } from '@/auth/SessionProvider';

import { fetchNotifications, fetchUnreadCount, markAllRead } from './api';

const root = ['notifications'] as const;
const unreadKey = [...root, 'unread'] as const;

export function useNotifications() {
  return useQuery({ queryKey: [...root, 'list'], queryFn: fetchNotifications });
}

/** Le nombre de notifications non vues, revérifié chaque minute tant que l'app est ouverte. */
export function useUnreadCount(): number {
  const { session } = useSession();
  const query = useQuery({
    queryKey: unreadKey,
    queryFn: fetchUnreadCount,
    enabled: session !== null,
    refetchInterval: 60_000,
    staleTime: 30_000,
  });
  return query.data ?? 0;
}

export function useMarkAllRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: markAllRead,
    // La pastille s'éteint tout de suite ; la liste garde ses « nouveau » jusqu'au prochain passage.
    onSuccess: () => queryClient.setQueryData(unreadKey, 0),
  });
}
