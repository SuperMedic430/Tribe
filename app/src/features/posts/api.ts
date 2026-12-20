import { getSupabase } from '@/lib/supabase';

import { countKinds, type KindCounts } from './kinds';
import { cleanBody, mediaContentType, mediaPath, type DraftMedia } from './rules';

const POSTS_BUCKET = 'posts';
const SIGNED_URL_SECONDS = 60 * 60;
const PAGE_SIZE = 20;

export type PostMedia = {
  id: string;
  kind: 'image' | 'video';
  path: string;
  width: number | null;
  height: number | null;
  durationSeconds: number | null;
};

export type PostAuthor = {
  id: string;
  username: string;
  displayName: string;
  avatarPath: string | null;
};

export type Post = {
  id: string;
  author: PostAuthor;
  body: string;
  createdAt: string;
  media: PostMedia[];
  /** Vrai si J'AI aimé. On ne sait jamais combien de J'aime une publication a reçus. */
  likedByMe: boolean;
  /** Combien de commentaires je peux lire dessous. Jamais de compteur de J'aime. */
  commentCount: number;
};

/** Où reprendre la liste : juste après la dernière publication reçue. */
export type PostCursor = { before: string; beforeId: string };

export type PostPage = { posts: Post[]; next: PostCursor | null };

export type Comment = {
  id: string;
  body: string;
  createdAt: string;
  author: PostAuthor;
  /** Vrai si J'AI aimé ce commentaire. */
  likedByMe: boolean;
  /**
   * Qui a aimé ce commentaire, seulement s'il est de moi (la base ne montre ces J'aime qu'à
   * l'auteur). Jamais de compteur pour les autres.
   */
  likedBy: string[];
};

/** Un fichier déjà envoyé, prêt à être rattaché à la publication. */
export type UploadedMedia = {
  kind: 'image' | 'video';
  path: string;
  width: number | null;
  height: number | null;
  duration?: number;
};

/** Envoie un fichier dans le dossier de la publication. Renvoyer le même fichier le remplace. */
export async function uploadMedia(userId: string, postId: string, media: DraftMedia): Promise<UploadedMedia> {
  const path = mediaPath(userId, postId, media);
  const response = await fetch(media.uri);
  const data = await response.arrayBuffer();
  const { error } = await getSupabase()
    .storage.from(POSTS_BUCKET)
    .upload(path, data, { contentType: mediaContentType(media), upsert: true });
  if (error) throw error;
  return {
    kind: media.kind,
    path,
    width: media.width,
    height: media.height,
    ...(media.kind === 'video' ? { duration: media.durationSeconds ?? 0 } : {}),
  };
}

/** Efface des fichiers envoyés qui ne serviront pas. Un échec ici ne bloque jamais la personne. */
export async function discardUploads(paths: string[]): Promise<void> {
  if (paths.length === 0) return;
  await getSupabase()
    .storage.from(POSTS_BUCKET)
    .remove(paths)
    .catch(() => undefined);
}

/** Crée la publication et ses médias d'un seul geste. La base vérifie tout de nouveau. */
export async function createPost(postId: string, body: string, media: UploadedMedia[]): Promise<void> {
  const { error } = await getSupabase().rpc('create_post', {
    p_id: postId,
    p_body: cleanBody(body),
    p_media: media,
  });
  if (error) throw error;
}

function asMedia(value: unknown): PostMedia[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((raw: unknown) => {
    if (typeof raw !== 'object' || raw === null) return [];
    const item = raw as Record<string, unknown>;
    if (typeof item.id !== 'string' || typeof item.path !== 'string') return [];
    if (item.kind !== 'image' && item.kind !== 'video') return [];
    const size = (side: unknown) => (typeof side === 'number' ? side : null);
    return [
      {
        id: item.id,
        kind: item.kind,
        path: item.path,
        width: size(item.width),
        height: size(item.height),
        durationSeconds: size(item.duration),
      },
    ];
  });
}

type PostQuery = {
  /** Les publications de cette personne. Sans auteur ni publication : le fil de ma tribu. */
  authorId?: string;
  /** Une seule publication. */
  postId?: string;
  cursor?: PostCursor | null;
};

/**
 * Une page de publications, de la plus récente à la plus ancienne.
 * La base ne rend que ce que j'ai le droit de voir (ma tribu et moi).
 */
export async function fetchPosts({ authorId, postId, cursor }: PostQuery = {}): Promise<PostPage> {
  const { data, error } = await getSupabase().rpc('list_posts', {
    ...(authorId ? { p_author: authorId } : {}),
    ...(postId ? { p_post: postId } : {}),
    ...(cursor ? { p_before: cursor.before, p_before_id: cursor.beforeId } : {}),
    p_limit: PAGE_SIZE,
  });
  if (error) throw error;
  const rows = data ?? [];
  const posts = rows.map((row): Post => ({
    id: row.id,
    author: {
      id: row.author_id,
      username: row.author_username,
      displayName: row.author_display_name,
      avatarPath: row.author_avatar_path,
    },
    body: row.body,
    createdAt: row.created_at,
    media: asMedia(row.media),
    likedByMe: row.liked_by_me,
    // Une base pas encore à jour ne rend que has_comments : on compte alors 1 s'il y en a.
    commentCount: row.comment_count ?? (row.has_comments ? 1 : 0),
  }));
  const last = rows[rows.length - 1];
  // Une page pleine laisse penser qu'il y en a une autre.
  const next = last && rows.length === PAGE_SIZE ? { before: last.created_at, beforeId: last.id } : null;
  return { posts, next };
}

/** Combien de publications une personne a, parmi celles que j'ai le droit de voir. */
/** Combien de publications de chaque type (photos, vidéos, textes) : les filtres rapides du profil. */
export async function fetchPostKinds(authorId: string): Promise<KindCounts> {
  const { data, error } = await getSupabase()
    .from('posts')
    .select('id, post_media (kind, position)')
    .eq('author_id', authorId)
    .limit(2000);
  if (error) throw error;
  return countKinds(data.map((row) => ({ media: row.post_media ?? [] })));
}

export async function countPosts(authorId: string): Promise<number> {
  const { count, error } = await getSupabase()
    .from('posts')
    .select('id', { count: 'exact', head: true })
    .eq('author_id', authorId);
  if (error) throw error;
  return count ?? 0;
}

export async function fetchPost(postId: string): Promise<Post | null> {
  const page = await fetchPosts({ postId });
  return page.posts[0] ?? null;
}

/** Supprime ma publication, puis ses fichiers. La base refuse si ce n'est pas la mienne. */
export async function deletePost(post: Pick<Post, 'id' | 'media'>): Promise<void> {
  const { error } = await getSupabase().from('posts').delete().eq('id', post.id);
  if (error) throw error;
  await discardUploads(post.media.map((item) => item.path));
}

/** Change le texte de ma publication (sa légende). La base refuse si ce n'est pas la mienne. */
export async function updatePostBody(postId: string, body: string): Promise<string> {
  const cleaned = cleanBody(body);
  const { data, error } = await getSupabase()
    .from('posts')
    .update({ body: cleaned })
    .eq('id', postId)
    .select('id');
  if (error) throw error;
  // Aucune ligne touchée : la publication n'existe plus, ou n'est pas à moi.
  if (data.length === 0) throw new Error('post_invalid');
  return cleaned;
}

/** Signale une publication ou un commentaire. La base le cache aussitôt à la personne qui signale. */
export async function reportContent(target: 'post' | 'comment', id: string): Promise<void> {
  const { error } = await getSupabase().rpc('report_content', { p_target_type: target, p_target_id: id });
  if (error) throw error;
}

export async function setLike(postId: string, userId: string, liked: boolean): Promise<void> {
  const likes = getSupabase().from('likes');
  const { error } = liked
    ? await likes.upsert(
        { post_id: postId, user_id: userId },
        { onConflict: 'post_id,user_id', ignoreDuplicates: true },
      )
    : await likes.delete().eq('post_id', postId).eq('user_id', userId);
  if (error) throw error;
}

/** Quelqu'un qui a aimé une de mes publications. */
export type Liker = { id: string; username: string; displayName: string; avatarPath: string | null };

/**
 * Qui a aimé une publication, du plus récent au plus ancien, sans moi. La base ne rend ces J'aime
 * qu'à l'auteur de la publication : jamais de compteur, et rien pour les publications des autres.
 */
export async function fetchPostLikers(postId: string, myId?: string): Promise<Liker[]> {
  const { data, error } = await getSupabase()
    .from('likes')
    .select('user_id, created_at, profiles (username, display_name, avatar_path)')
    .eq('post_id', postId)
    .order('created_at', { ascending: false })
    .limit(200);
  if (error) throw error;
  return likersFrom(data, myId);
}

type LikerRow = {
  user_id: string;
  profiles: { username: string; display_name: string; avatar_path: string | null } | null;
};

/** Garde les personnes visibles (un profil bloqué revient vide), sans moi. */
export function likersFrom(rows: LikerRow[], myId: string | undefined): Liker[] {
  return rows.flatMap((row) =>
    row.profiles && row.user_id !== myId
      ? [
          {
            id: row.user_id,
            username: row.profiles.username,
            displayName: row.profiles.display_name,
            avatarPath: row.profiles.avatar_path,
          },
        ]
      : [],
  );
}

/** Les commentaires d'une publication, du plus ancien au plus récent. */
export async function fetchComments(postId: string, myId?: string): Promise<Comment[]> {
  const { data, error } = await getSupabase()
    .from('comments')
    .select(
      'id, body, created_at, author_id, profiles!comments_author_id_fkey (username, display_name, avatar_path), comment_likes (user_id, created_at, profiles (username, display_name))',
    )
    .eq('post_id', postId)
    .order('created_at', { ascending: true })
    .limit(200);
  if (error) throw error;
  // Un commentaire dont l'auteur n'est plus visible (blocage) n'est pas montré.
  return data.flatMap((row) =>
    row.profiles
      ? [
          {
            id: row.id,
            body: row.body,
            createdAt: row.created_at,
            author: {
              id: row.author_id,
              username: row.profiles.username,
              displayName: row.profiles.display_name,
              avatarPath: row.profiles.avatar_path,
            },
            ...commentLikes(row.comment_likes ?? [], myId),
          },
        ]
      : [],
  );
}

type CommentLikeRow = {
  user_id: string;
  created_at: string;
  profiles: { username: string; display_name: string } | null;
};

/** Mon J'aime, et les noms de ceux qui ont aimé (la base ne les rend qu'à l'auteur du commentaire). */
export function commentLikes(
  rows: CommentLikeRow[],
  myId: string | undefined,
): Pick<Comment, 'likedByMe' | 'likedBy'> {
  const others = rows
    .filter((row) => row.user_id !== myId && row.profiles)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
  return {
    likedByMe: rows.some((row) => row.user_id === myId),
    likedBy: others.map((row) => row.profiles?.display_name || row.profiles?.username || ''),
  };
}

export async function setCommentLike(commentId: string, userId: string, liked: boolean): Promise<void> {
  const likes = getSupabase().from('comment_likes');
  const { error } = liked
    ? await likes.upsert(
        { comment_id: commentId, user_id: userId },
        { onConflict: 'comment_id,user_id', ignoreDuplicates: true },
      )
    : await likes.delete().eq('comment_id', commentId).eq('user_id', userId);
  if (error) throw error;
}

export async function addComment(postId: string, userId: string, body: string): Promise<void> {
  const { error } = await getSupabase()
    .from('comments')
    .insert({ post_id: postId, author_id: userId, body: cleanBody(body) });
  if (error) throw error;
}

export async function deleteComment(commentId: string): Promise<void> {
  const { error } = await getSupabase().from('comments').delete().eq('id', commentId);
  if (error) throw error;
}

/** Adresses temporaires pour afficher des médias (le compartiment est privé). */
export async function signedMediaUrls(paths: string[]): Promise<Record<string, string>> {
  if (paths.length === 0) return {};
  const { data, error } = await getSupabase()
    .storage.from(POSTS_BUCKET)
    .createSignedUrls(paths, SIGNED_URL_SECONDS);
  if (error) throw error;
  const urls: Record<string, string> = {};
  for (const item of data) {
    if (item.path && item.signedUrl) urls[item.path] = item.signedUrl;
  }
  return urls;
}
