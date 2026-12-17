// Les règles d'une publication, sans rien d'affiché : faciles à tester.
// La base applique les mêmes règles de son côté (fonction create_post) ; ici, on évite
// seulement d'envoyer des fichiers pour une publication qui serait refusée.

export const MAX_BODY_LENGTH = 2000;
export const MAX_COMMENT_LENGTH = 1000;
export const MAX_PHOTOS = 10;
export const MAX_VIDEO_SECONDS = 60;
/** Les appareils arrondissent la durée : une vidéo de « 60 s » peut en faire 60,4. */
export const VIDEO_TOLERANCE_SECONDS = 1;
export const MAX_VIDEO_BYTES = 100 * 1024 * 1024;
/** Le plus grand côté d'une photo envoyée, en pixels. */
export const MAX_IMAGE_EDGE = 2048;

export type ComposeKind = 'text' | 'photo' | 'video';

export type DraftMedia = {
  /** Numéro stable (0 à 9) qui sert de nom au fichier, même si l'ordre change. */
  slot: number;
  kind: 'image' | 'video';
  uri: string;
  width: number | null;
  height: number | null;
  /** Vidéo seulement. */
  durationSeconds?: number;
  mimeType?: string | null;
  fileSize?: number | null;
};

export type DraftProblem =
  'empty' | 'tooLong' | 'tooManyPhotos' | 'videoTooLong' | 'videoTooHeavy' | 'videoUnreadable';

export function isComposeKind(value: unknown): value is ComposeKind {
  return value === 'text' || value === 'photo' || value === 'video';
}

export function cleanBody(body: string): string {
  return body.trim();
}

export function bodyLength(body: string): number {
  return Array.from(cleanBody(body)).length;
}

/** Un commentaire se publie s'il contient quelque chose et tient en 1000 caractères. */
export function canComment(body: string): boolean {
  const length = bodyLength(body);
  return length > 0 && length <= MAX_COMMENT_LENGTH;
}

export function videoProblem(media: Pick<DraftMedia, 'durationSeconds' | 'fileSize'>): DraftProblem | null {
  const seconds = media.durationSeconds ?? 0;
  // Sans durée connue, on ne peut pas garantir les 60 secondes : la base refuserait la vidéo.
  if (!(seconds > 0)) return 'videoUnreadable';
  if (seconds > MAX_VIDEO_SECONDS + VIDEO_TOLERANCE_SECONDS) return 'videoTooLong';
  if ((media.fileSize ?? 0) > MAX_VIDEO_BYTES) return 'videoTooHeavy';
  return null;
}

/** Ce qui empêche de publier, ou `null` si tout est bon. */
export function draftProblem(
  kind: ComposeKind,
  body: string,
  media: readonly DraftMedia[],
): DraftProblem | null {
  if (bodyLength(body) > MAX_BODY_LENGTH) return 'tooLong';
  if (kind === 'text') return bodyLength(body) === 0 ? 'empty' : null;
  if (media.length === 0) return 'empty';
  if (kind === 'photo') return media.length > MAX_PHOTOS ? 'tooManyPhotos' : null;
  const video = media[0];
  return video ? videoProblem(video) : 'empty';
}

/** Réduit une image pour que son plus grand côté tienne dans `max`, sans jamais l'agrandir. */
export function fitWithin(width: number, height: number, max: number): { width: number; height: number } {
  const longest = Math.max(width, height);
  if (longest <= max || longest === 0) return { width, height };
  const ratio = max / longest;
  return { width: Math.max(1, Math.round(width * ratio)), height: Math.max(1, Math.round(height * ratio)) };
}

/**
 * Le cadre d'une photo prise dans l'app : 3:4 debout, 4:3 couchée (le sens vient de l'image).
 * Rend la zone centrale à garder, ou `null` si l'image a déjà ce format.
 */
export function photoFrameCrop(
  width: number,
  height: number,
): { originX: number; originY: number; width: number; height: number } | null {
  if (width <= 0 || height <= 0) return null;
  const ratio = width >= height ? 4 / 3 : 3 / 4;
  let w = width;
  let h = Math.round(width / ratio);
  if (h > height) {
    h = height;
    w = Math.round(height * ratio);
  }
  if (Math.abs(w - width) <= 1 && Math.abs(h - height) <= 1) return null;
  return { originX: Math.floor((width - w) / 2), originY: Math.floor((height - h) / 2), width: w, height: h };
}

/** Le premier numéro libre entre 0 et 9, ou `null` s'il n'y a plus de place. */
export function freeSlot(media: readonly Pick<DraftMedia, 'slot'>[]): number | null {
  for (let slot = 0; slot < MAX_PHOTOS; slot += 1) {
    if (!media.some((item) => item.slot === slot)) return slot;
  }
  return null;
}

export function videoExtension(media: Pick<DraftMedia, 'mimeType' | 'uri'>): 'mp4' | 'mov' {
  if (media.mimeType === 'video/quicktime' || /\.mov(\?|$)/i.test(media.uri)) return 'mov';
  return 'mp4';
}

export function mediaContentType(media: Pick<DraftMedia, 'kind' | 'mimeType' | 'uri'>): string {
  if (media.kind === 'image') return 'image/jpeg';
  return videoExtension(media) === 'mov' ? 'video/quicktime' : 'video/mp4';
}

/** Où ranger un fichier : posts/<moi>/<publication>/<numéro>.<extension>. La base refuse tout autre chemin. */
export function mediaPath(
  userId: string,
  postId: string,
  media: Pick<DraftMedia, 'slot' | 'kind' | 'mimeType' | 'uri'>,
): string {
  const extension = media.kind === 'image' ? 'jpg' : videoExtension(media);
  return `${userId}/${postId}/${media.slot}.${extension}`;
}

/** Déplace un élément de la position `from` à la position `to` (bornée à la liste), sans modifier l'original. */
export function moveItem<T>(items: readonly T[], from: number, to: number): T[] {
  const next = [...items];
  if (from < 0 || from >= next.length) return next;
  const target = Math.max(0, Math.min(next.length - 1, to));
  const [moved] = next.splice(from, 1);
  next.splice(target, 0, moved as T);
  return next;
}
