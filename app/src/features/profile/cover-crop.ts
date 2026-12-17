/**
 * Le recadrage de l'image de fond : la personne déplace et agrandit la photo derrière un cadre
 * qui a la forme exacte de l'image de fond de son profil. Ces calculs restent purs pour être testés.
 */

export type Size = { width: number; height: number };

/** Position de la photo : agrandissement (1 = elle couvre juste le cadre) et décalage de son centre. */
export type CropView = { zoom: number; x: number; y: number };

export const MAX_ZOOM = 4;
export const START_VIEW: CropView = { zoom: 1, x: 0, y: 0 };

/** Échelle à laquelle la photo couvre tout juste le cadre. */
export function coverScale(image: Size, frame: Size): number {
  return Math.max(frame.width / image.width, frame.height / image.height);
}

/** Garde la photo assez grande, et assez centrée, pour que le cadre soit toujours plein. */
export function clampView(image: Size, frame: Size, view: CropView): CropView {
  const zoom = Math.min(MAX_ZOOM, Math.max(1, view.zoom));
  const scale = coverScale(image, frame) * zoom;
  const maxX = Math.max(0, (image.width * scale - frame.width) / 2);
  const maxY = Math.max(0, (image.height * scale - frame.height) / 2);
  return {
    zoom,
    x: Math.min(maxX, Math.max(-maxX, view.x)),
    y: Math.min(maxY, Math.max(-maxY, view.y)),
  };
}

/** La partie de la photo, en pixels de l'image, qui se trouve dans le cadre. */
export function cropRect(
  image: Size,
  frame: Size,
  view: CropView,
): { originX: number; originY: number; width: number; height: number } {
  const v = clampView(image, frame, view);
  const scale = coverScale(image, frame) * v.zoom;
  const width = Math.min(image.width, Math.round(frame.width / scale));
  const height = Math.min(image.height, Math.round(frame.height / scale));
  const originX = ((image.width * scale) / 2 - v.x - frame.width / 2) / scale;
  const originY = ((image.height * scale) / 2 - v.y - frame.height / 2) / scale;
  return {
    originX: Math.min(image.width - width, Math.max(0, Math.round(originX))),
    originY: Math.min(image.height - height, Math.max(0, Math.round(originY))),
    width,
    height,
  };
}
