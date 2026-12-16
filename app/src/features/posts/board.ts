import type { Post } from './api';
import { mediaAspectRatio } from './display';

/** Le genre de tuile : chaque type de publication a sa forme sur le « board ». */
export type BoardTile =
  | { kind: 'photo'; post: Post; height: number }
  | { kind: 'video'; post: Post; height: number }
  /** Quelques mots : écrits gros, au pinceau, sur une couleur de la marque. */
  | { kind: 'quote'; post: Post; height: number; paper: 0 | 1 | 2 }
  /** Un texte plus long : une page qu'on commence à lire. */
  | { kind: 'page'; post: Post; height: number };

const QUOTE_MAX = 70;
/** Sans dimensions connues : une photo en 4:5, une vidéo en 3:4. */
const PHOTO_FALLBACK = 4 / 5;
const VIDEO_FALLBACK = 3 / 4;

function stableNumber(id: string): number {
  let sum = 0;
  for (let index = 0; index < id.length; index += 1) sum = (sum * 31 + id.charCodeAt(index)) % 9973;
  return sum;
}

/** La forme d'une publication pour une colonne de cette largeur. Les hauteurs de texte sont estimées. */
export function boardTile(post: Post, width: number): BoardTile {
  const first = post.media[0];
  if (first?.kind === 'image') {
    // Une photo garde son orientation : verticale ou horizontale, comme elle a été prise.
    return { kind: 'photo', post, height: Math.round(width / mediaAspectRatio(first, PHOTO_FALLBACK)) };
  }
  if (first?.kind === 'video') {
    return { kind: 'video', post, height: Math.round(width / mediaAspectRatio(first, VIDEO_FALLBACK)) };
  }

  const length = post.body.trim().length;
  if (length <= QUOTE_MAX) {
    const lines = Math.max(2, Math.ceil(length / 11));
    const paper = (stableNumber(post.id) % 3) as 0 | 1 | 2;
    return { kind: 'quote', post, height: Math.round(Math.min(width * 1.3, 56 + lines * 34)), paper };
  }
  const lines = Math.min(9, Math.ceil(length / 22));
  return { kind: 'page', post, height: 40 + lines * 24 };
}

/**
 * Range les publications en colonnes, comme sur un babillard : chacune va dans la colonne la plus courte.
 * L'ordre reste chronologique de haut en bas.
 */
export function boardColumns(posts: Post[], width: number, count = 2, gap = 0): BoardTile[][] {
  const columns: BoardTile[][] = Array.from({ length: count }, () => []);
  const heights = new Array<number>(count).fill(0);
  for (const post of posts) {
    const tile = boardTile(post, width);
    let shortest = 0;
    for (let index = 1; index < count; index += 1) {
      if ((heights[index] ?? 0) < (heights[shortest] ?? 0)) shortest = index;
    }
    columns[shortest]?.push(tile);
    heights[shortest] = (heights[shortest] ?? 0) + tile.height + gap;
  }
  return columns;
}
