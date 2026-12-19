import { getSupabase } from '@/lib/supabase';

export type NotificationKind = 'link_request' | 'link_accepted' | 'like' | 'comment';

export type AppNotification = {
  id: string;
  kind: NotificationKind;
  createdAt: string;
  read: boolean;
  actor: { id: string; username: string; displayName: string; avatarPath: string | null };
  postId: string | null;
  /** Ce dont on parle : de quoi montrer la miniature de la publication à droite. */
  post: NotificationPost | null;
  /** Le texte du commentaire laissé, pour en montrer un extrait. */
  commentBody: string | null;
};

export type NotificationPost = {
  body: string;
  /** Le premier média de la publication, s'il y en a un. */
  media: { kind: 'image' | 'video'; path: string } | null;
};

// Assez pour regrouper une vingtaine de commentaires sans perdre le reste de la semaine.
const PAGE_SIZE = 150;

type RawPost = {
  body: string;
  post_media: { kind: 'image' | 'video'; storage_path: string; position: number }[] | null;
} | null;

function asPost(post: RawPost): NotificationPost | null {
  if (!post) return null;
  const first = [...(post.post_media ?? [])].sort((a, b) => a.position - b.position)[0];
  return { body: post.body, media: first ? { kind: first.kind, path: first.storage_path } : null };
}

/** Mes notifications, de la plus récente à la plus ancienne. La base ne rend que les miennes. */
export async function fetchNotifications(): Promise<AppNotification[]> {
  const { data, error } = await getSupabase()
    .from('notifications')
    .select(
      'id, kind, created_at, read_at, post_id, actor_id, actor:profiles!notifications_actor_id_fkey (username, display_name, avatar_path), post:posts!notifications_post_id_fkey (body, post_media (kind, storage_path, position)), comment:comments!notifications_comment_id_fkey (body)',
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
            post: asPost(row.post),
            commentBody: row.comment?.body ?? null,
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
