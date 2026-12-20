import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData,
  type QueryClient,
} from '@tanstack/react-query';
import { useCallback, useRef, useState } from 'react';

import { useSession } from '@/auth/SessionProvider';

import {
  addComment,
  countPosts,
  createPost,
  deleteComment,
  deletePost,
  discardUploads,
  fetchComments,
  fetchPost,
  fetchPostKinds,
  fetchPostLikers,
  fetchPosts,
  reportContent,
  setCommentLike,
  setLike,
  signedMediaUrls,
  updatePostBody,
  uploadMedia,
  type Comment,
  type Post,
  type PostCursor,
  type PostPage,
  type UploadedMedia,
} from './api';
import type { DraftMedia } from './rules';

// Toutes les listes de publications partagent la racine « posts » :
// un J'aime ou une suppression se répercute partout d'un seul geste.
const postsRoot = ['posts'] as const;
const listRoot = [...postsRoot, 'list'] as const;
const oneRoot = [...postsRoot, 'one'] as const;
const countKey = (authorId: string | undefined) => [...postsRoot, 'count', authorId] as const;
const commentsKey = (postId: string | undefined) => [...postsRoot, 'comments', postId] as const;

function usePostList(scope: string, authorId: string | undefined, enabled: boolean) {
  return useInfiniteQuery({
    queryKey: [...listRoot, scope, authorId ?? null],
    queryFn: ({ pageParam }) => fetchPosts({ ...(authorId ? { authorId } : {}), cursor: pageParam }),
    initialPageParam: null as PostCursor | null,
    getNextPageParam: (last) => last.next,
    enabled,
  });
}

/** Le fil d'accueil : mes publications et celles de ma tribu. */
export function useFeed() {
  return usePostList('feed', undefined, true);
}

/** Les publications d'une personne. Vide si elles ne me sont pas visibles. */
export function usePostsBy(authorId: string | undefined, enabled = true) {
  return usePostList('by', authorId, enabled && authorId !== undefined);
}

export type PostListQuery = ReturnType<typeof useFeed>;

/** Le nombre de publications d'une personne. */
export function usePostCount(authorId: string | undefined) {
  return useQuery({
    queryKey: countKey(authorId),
    queryFn: () => countPosts(authorId as string),
    enabled: authorId !== undefined,
  });
}

/** Combien de photos, de vidéos et de textes une personne a publiés (filtres rapides du profil). */
export function usePostKinds(authorId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: [...postsRoot, 'kinds', authorId],
    queryFn: () => fetchPostKinds(authorId as string),
    enabled: enabled && authorId !== undefined,
  });
}

/** Une publication seule, d'abord prise dans les listes déjà chargées. */
export function usePost(postId: string | undefined) {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: [...oneRoot, postId],
    queryFn: () => fetchPost(postId as string),
    enabled: postId !== undefined,
    initialData: () => {
      for (const [, data] of queryClient.getQueriesData<InfiniteData<PostPage>>({ queryKey: listRoot })) {
        const found = data?.pages.flatMap((page) => page.posts).find((post) => post.id === postId);
        if (found) return found;
      }
      return undefined;
    },
    initialDataUpdatedAt: 0,
  });
}

/** Applique un changement à une publication partout où elle est déjà affichée. */
function patchPost(queryClient: QueryClient, postId: string, change: (post: Post) => Post | null) {
  queryClient.setQueriesData<InfiniteData<PostPage>>({ queryKey: listRoot }, (data) =>
    data
      ? {
          ...data,
          pages: data.pages.map((page) => ({
            ...page,
            posts: page.posts.flatMap((post) => {
              if (post.id !== postId) return [post];
              const changed = change(post);
              return changed ? [changed] : [];
            }),
          })),
        }
      : data,
  );
  queryClient.setQueriesData<Post | null>({ queryKey: [...oneRoot, postId] }, (post) =>
    post ? change(post) : post,
  );
}

/** Qui a aimé MA publication (la base ne le dit qu'à l'auteur). Rien n'est demandé pour les autres. */
export function usePostLikers(postId: string, mine: boolean) {
  const { session } = useSession();
  const myId = session?.user.id;
  return useQuery({
    queryKey: [...postsRoot, 'likers', postId],
    queryFn: () => fetchPostLikers(postId, myId),
    enabled: mine && Boolean(myId),
    staleTime: 30_000,
  });
}

/** J'aime ou je n'aime plus. L'écran change tout de suite ; il revient en arrière si la base refuse. */
export function useToggleLike() {
  const queryClient = useQueryClient();
  const { session } = useSession();
  const userId = session?.user.id;
  return useMutation({
    mutationFn: ({ postId, liked }: { postId: string; liked: boolean }) => {
      if (!userId) throw new Error('not_authenticated');
      return setLike(postId, userId, liked);
    },
    onMutate: ({ postId, liked }) => {
      patchPost(queryClient, postId, (post) => ({ ...post, likedByMe: liked }));
    },
    onError: (_error, { postId, liked }) => {
      patchPost(queryClient, postId, (post) => ({ ...post, likedByMe: !liked }));
    },
  });
}

export function useDeletePost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (post: Post) => deletePost(post),
    onSuccess: (_result, post) => {
      patchPost(queryClient, post.id, () => null);
      void queryClient.invalidateQueries({ queryKey: countKey(post.author.id) });
    },
  });
}

/** Modifier le texte (la légende) de ma publication : il change partout où elle est affichée. */
export function useEditPost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ postId, body }: { postId: string; body: string }) => updatePostBody(postId, body),
    onSuccess: (body, { postId }) => patchPost(queryClient, postId, (post) => ({ ...post, body })),
  });
}

/** Signaler une publication : elle sort aussitôt de mes listes. */
export function useReportPost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (postId: string) => reportContent('post', postId),
    onSuccess: (_result, postId) => patchPost(queryClient, postId, () => null),
  });
}

/** Signaler un commentaire : il sort aussitôt de la liste. */
export function useReportComment(postId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (commentId: string) => reportContent('comment', commentId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: commentsKey(postId) });
      const left = queryClient.getQueryData<unknown[]>(commentsKey(postId));
      patchPost(queryClient, postId, (post) => ({ ...post, commentCount: left?.length ?? 0 }));
    },
  });
}

export function useComments(postId: string | undefined) {
  const { session } = useSession();
  const myId = session?.user.id;
  return useQuery({
    queryKey: commentsKey(postId),
    queryFn: () => fetchComments(postId as string, myId),
    enabled: postId !== undefined,
  });
}

/** Aimer un commentaire, ou retirer mon J'aime. Le cœur change tout de suite. */
export function useToggleCommentLike(postId: string) {
  const queryClient = useQueryClient();
  const { session } = useSession();
  const userId = session?.user.id;
  const patch = (commentId: string, liked: boolean) =>
    queryClient.setQueryData<Comment[]>(commentsKey(postId), (comments) =>
      comments?.map((comment) => (comment.id === commentId ? { ...comment, likedByMe: liked } : comment)),
    );
  return useMutation({
    mutationFn: ({ commentId, liked }: { commentId: string; liked: boolean }) => {
      if (!userId) throw new Error('not_authenticated');
      return setCommentLike(commentId, userId, liked);
    },
    onMutate: ({ commentId, liked }) => patch(commentId, liked),
    onError: (_error, { commentId, liked }) => patch(commentId, !liked),
  });
}

export function useAddComment(postId: string) {
  const queryClient = useQueryClient();
  const { session } = useSession();
  const userId = session?.user.id;
  return useMutation({
    mutationFn: (body: string) => {
      if (!userId) throw new Error('not_authenticated');
      return addComment(postId, userId, body);
    },
    onSuccess: async () => {
      patchPost(queryClient, postId, (post) => ({ ...post, commentCount: post.commentCount + 1 }));
      await queryClient.invalidateQueries({ queryKey: commentsKey(postId) });
      const all = queryClient.getQueryData<unknown[]>(commentsKey(postId));
      if (all) patchPost(queryClient, postId, (post) => ({ ...post, commentCount: all.length }));
    },
  });
}

export function useDeleteComment(postId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (commentId: string) => deleteComment(commentId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: commentsKey(postId) });
      const left = queryClient.getQueryData<unknown[]>(commentsKey(postId));
      patchPost(queryClient, postId, (post) => ({ ...post, commentCount: left?.length ?? 0 }));
    },
  });
}

/** Les adresses temporaires d'une liste de médias. Renouvelées avant qu'elles n'expirent. */
export function useMediaUrls(paths: string[]) {
  return useQuery({
    queryKey: ['media-urls', ...paths],
    queryFn: () => signedMediaUrls(paths),
    enabled: paths.length > 0,
    staleTime: 45 * 60 * 1000,
    gcTime: 50 * 60 * 1000,
  });
}

type PublishInput = { postId: string; body: string; media: DraftMedia[] };
export type PublishProgress = { sent: number; total: number };

/**
 * Publie : envoie les fichiers un par un, puis crée la publication.
 * Après un échec, on peut relancer : les fichiers déjà envoyés ne repartent pas.
 */
export function usePublish() {
  const queryClient = useQueryClient();
  const { session } = useSession();
  const userId = session?.user.id;
  // Ce qui est déjà envoyé, par adresse locale du fichier.
  const sent = useRef(new Map<string, UploadedMedia>());
  const [progress, setProgress] = useState<PublishProgress | null>(null);

  const mutation = useMutation({
    mutationFn: async ({ postId, body, media }: PublishInput) => {
      if (!userId) throw new Error('not_authenticated');
      setProgress({ sent: 0, total: media.length });
      const uploaded: UploadedMedia[] = [];
      for (const [index, item] of media.entries()) {
        const done = sent.current.get(item.uri) ?? (await uploadMedia(userId, postId, item));
        sent.current.set(item.uri, done);
        uploaded.push(done);
        setProgress({ sent: index + 1, total: media.length });
      }
      await createPost(postId, body, uploaded);
      // Les fichiers envoyés puis retirés du brouillon ne servent plus.
      const kept = new Set(uploaded.map((item) => item.path));
      const orphans = [...sent.current.values()].map((item) => item.path).filter((path) => !kept.has(path));
      sent.current.clear();
      void discardUploads(orphans);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: postsRoot }),
    onSettled: () => setProgress(null),
  });

  /** À appeler quand la personne abandonne son brouillon : on ne laisse aucun fichier derrière. */
  const discard = useCallback(() => {
    const paths = [...sent.current.values()].map((item) => item.path);
    sent.current.clear();
    void discardUploads(paths);
  }, []);

  return { ...mutation, progress, discard };
}
