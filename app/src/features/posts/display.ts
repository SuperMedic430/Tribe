import type { PostMedia } from './api';

const dateFormat = new Intl.DateTimeFormat('fr-CA', { day: 'numeric', month: 'long', year: 'numeric' });

export function formatPostDate(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? '' : dateFormat.format(date);
}

/** Hauteur d'un média : on respecte ses proportions, entre un format paysage et un format portrait. */
export function mediaAspectRatio(media: Pick<PostMedia, 'width' | 'height'>): number {
  if (!media.width || !media.height) return 1;
  return Math.min(1.91, Math.max(0.8, media.width / media.height));
}
