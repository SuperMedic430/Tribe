import type { Post } from './api';

/** Les filtres rapides du profil : toutes les publications, ou un seul type. */
export type PostFilter = 'all' | 'photo' | 'video' | 'text';
export type PostKind = Exclude<PostFilter, 'all'>;
export type KindCounts = Record<PostFilter, number>;

/** Le type d'une publication, d'après son premier média (comme les tuiles du board). */
export function postKind(post: Pick<Post, 'media'>): PostKind {
  const first = post.media[0];
  if (!first) return 'text';
  return first.kind === 'video' ? 'video' : 'photo';
}

export function matchesFilter(post: Pick<Post, 'media'>, filter: PostFilter): boolean {
  return filter === 'all' || postKind(post) === filter;
}

/** Compte les publications par type, à partir du type du premier média de chacune. */
export function countKinds(rows: { media: { kind: 'image' | 'video'; position: number }[] }[]): KindCounts {
  const counts: KindCounts = { all: 0, photo: 0, video: 0, text: 0 };
  for (const row of rows) {
    const first = [...row.media].sort((a, b) => a.position - b.position)[0];
    const kind: PostKind = !first ? 'text' : first.kind === 'video' ? 'video' : 'photo';
    counts.all += 1;
    counts[kind] += 1;
  }
  return counts;
}
