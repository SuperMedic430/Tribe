import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useRef, useState } from 'react';

import { useSession } from '@/auth/SessionProvider';

import {
  createPost,
  discardUploads,
  fetchPostsBy,
  signedMediaUrls,
  uploadMedia,
  type UploadedMedia,
} from './api';
import type { DraftMedia } from './rules';

const postsRoot = ['posts'] as const;

/** Les publications d'une personne. Vide si elles ne me sont pas visibles. */
export function usePostsBy(authorId: string | undefined) {
  return useQuery({
    queryKey: [...postsRoot, 'by', authorId],
    queryFn: () => fetchPostsBy(authorId as string),
    enabled: authorId !== undefined,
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
