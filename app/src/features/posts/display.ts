import type { PostMedia } from './api';

const dateFormat = new Intl.DateTimeFormat('fr-CA', { day: 'numeric', month: 'long', year: 'numeric' });

export function formatPostDate(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? '' : dateFormat.format(date);
}

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const dayMonth = new Intl.DateTimeFormat('fr-CA', { day: 'numeric', month: 'short' });
const dayMonthYear = new Intl.DateTimeFormat('fr-CA', { day: 'numeric', month: 'short', year: 'numeric' });

/**
 * Une date courte, comme sur Instagram : « à l'instant », « 20 min », « 3 h », « 4 j », puis la
 * date (« 12 déc. », avec l'année si ce n'est pas l'année en cours) passé une semaine.
 */
export function formatShortAgo(iso: string, now: Date = new Date()): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const elapsed = Math.max(0, now.getTime() - date.getTime());
  if (elapsed < MINUTE) return 'à l’instant';
  if (elapsed < HOUR) return `${Math.floor(elapsed / MINUTE)} min`;
  if (elapsed < DAY) return `${Math.floor(elapsed / HOUR)} h`;
  if (elapsed < 7 * DAY) return `${Math.floor(elapsed / DAY)} j`;
  return (date.getFullYear() === now.getFullYear() ? dayMonth : dayMonthYear).format(date);
}

/** La même date courte, en phrase : « il y a 20 min », « il y a 4 j », « 12 déc. ». */
export function formatAgo(iso: string, now: Date = new Date()): string {
  const short = formatShortAgo(iso, now);
  const elapsed = now.getTime() - new Date(iso).getTime();
  return elapsed >= MINUTE && elapsed < 7 * DAY ? `il y a ${short}` : short;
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
