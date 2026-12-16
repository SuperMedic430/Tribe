import type { PostMedia } from './api';

const dateFormat = new Intl.DateTimeFormat('fr-CA', { day: 'numeric', month: 'long', year: 'numeric' });

export function formatPostDate(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? '' : dateFormat.format(date);
}

/** Le plus vertical : un écran de téléphone tenu debout (9:16). */
export const MIN_MEDIA_RATIO = 9 / 16;
/** Le plus horizontal : un panorama raisonnable. */
export const MAX_MEDIA_RATIO = 1.91;

/**
 * Proportions d'affichage d'un média : une photo ou une vidéo verticale reste verticale, une horizontale
 * reste horizontale. Seuls les formats extrêmes (plus haut que 9:16, panoramas) sont ramenés aux bornes.
 */
export function mediaAspectRatio(media: Pick<PostMedia, 'width' | 'height'>, fallback = 1): number {
  if (!media.width || !media.height) return fallback;
  return Math.min(MAX_MEDIA_RATIO, Math.max(MIN_MEDIA_RATIO, media.width / media.height));
}
