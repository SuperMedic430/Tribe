import { getSupabase } from '@/lib/supabase';

export type NotificationKind = 'link_request' | 'link_accepted' | 'like' | 'comment';

export type AppNotification = {
  id: string;
  kind: NotificationKind;
  createdAt: string;
  read: boolean;
  actor: { id: string; username: string; displayName: string; avatarPath: string | null };
  postId: string | null;
};

const PAGE_SIZE = 50;

/** Mes notifications, de la plus récente à la plus ancienne. La base ne rend que les miennes. */
export async function fetchNotifications(): Promise<AppNotification[]> {
  const { data, error } = await getSupabase()
    .from('notifications')
    .select(
      'id, kind, created_at, read_at, post_id, actor_id, actor:profiles!notifications_actor_id_fkey (username, display_name, avatar_path)',
    )
    .order('created_at', { ascending: false })
    .limit(PAGE_SIZE);
  if (error) throw error;
  // Une notification dont l'auteur n'est plus visible (blocage) n'est pas montrée.
  return data.flatMap((row) =>
    row.actor
      ? [
          {
            id: row.id,
            kind: row.kind,
            createdAt: row.created_at,
            read: row.read_at !== null,
            actor: {
              id: row.actor_id,
              username: row.actor.username,
              displayName: row.actor.display_name,
              avatarPath: row.actor.avatar_path,
            },
            postId: row.post_id,
          },
        ]
      : [],
  );
}

/** Combien de notifications je n'ai pas encore vues. Sert seulement à allumer la pastille de l'onglet. */
export async function fetchUnreadCount(): Promise<number> {
  const { count, error } = await getSupabase()
    .from('notifications')
    .select('id', { count: 'exact', head: true })
    .is('read_at', null);
  if (error) throw error;
  return count ?? 0;
}

export async function markAllRead(): Promise<void> {
  const { error } = await getSupabase().rpc('mark_notifications_read');
  if (error) throw error;
}
