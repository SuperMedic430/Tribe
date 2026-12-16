import { getSupabase } from '@/lib/supabase';

import { cleanBody, mediaContentType, mediaPath, type DraftMedia } from './rules';

const POSTS_BUCKET = 'posts';
const SIGNED_URL_SECONDS = 60 * 60;
const PAGE_SIZE = 30;

export type PostMedia = {
  id: string;
  kind: 'image' | 'video';
  path: string;
  width: number | null;
  height: number | null;
  durationSeconds: number | null;
};

export type Post = {
  id: string;
  authorId: string;
  body: string;
  createdAt: string;
  media: PostMedia[];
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

/** Les publications d'une personne, de la plus récente à la plus ancienne. */
export async function fetchPostsBy(authorId: string): Promise<Post[]> {
  const { data, error } = await getSupabase()
    .from('posts')
    .select(
      'id, author_id, body, created_at, post_media (id, kind, storage_path, position, width, height, duration_seconds)',
    )
    .eq('author_id', authorId)
    .order('created_at', { ascending: false })
    .limit(PAGE_SIZE);
  if (error) throw error;
  return data.map((row) => ({
    id: row.id,
    authorId: row.author_id,
    body: row.body,
    createdAt: row.created_at,
    media: [...row.post_media]
      .sort((first, second) => first.position - second.position)
      .map((item) => ({
        id: item.id,
        kind: item.kind,
        path: item.storage_path,
        width: item.width,
        height: item.height,
        durationSeconds: item.duration_seconds,
      })),
  }));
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
