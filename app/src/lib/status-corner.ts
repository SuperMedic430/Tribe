import { Platform, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Screen = { os: string; width: number; height: number; insetRight: number };

/** La zone que le téléphone garde pour lui en haut à droite de l'écran, en points. */
export type StatusCorner = { width: number; height: number };

// Écran extérieur de l'iPhone Duo (466 × 678 points) : l'heure et le réseau sont affichés dans une
// pastille verticale en haut à droite, par-dessus l'app, et le téléphone n'annonce aucune marge
// sûre. Mesurée sur les captures d'un vrai appareil : elle commence à 390 points du bord gauche et
// descend jusqu'à 158 points. On garde cette zone libre de tout texte et de tout bouton.
const DUO_OUTER = { minWidth: 440, maxWidth: 480, maxHeight: 720, width: 84, height: 164 };
const NONE: StatusCorner = { width: 0, height: 0 };

export function statusCorner({ os, width, height }: Omit<Screen, 'insetRight'>): StatusCorner {
  if (os !== 'ios') return NONE;
  const duoOuter =
    width >= DUO_OUTER.minWidth && width <= DUO_OUTER.maxWidth && height <= DUO_OUTER.maxHeight;
  return duoOuter ? { width: DUO_OUTER.width, height: DUO_OUTER.height } : NONE;
}

/** Largeur à laisser libre en haut à droite de l'écran, en points. */
export function topRightClearance({ os, width, height, insetRight }: Screen): number {
  if (insetRight > 0) return insetRight;
  return statusCorner({ os, width, height }).width;
}

export function useStatusCorner(): StatusCorner {
  const { width, height } = useWindowDimensions();
  return statusCorner({ os: Platform.OS, width, height });
}

export function useTopRightClearance(): number {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  return topRightClearance({ os: Platform.OS, width, height, insetRight: insets.right });
}

/**
 * Hauteur maximale d'une photo ou d'une vidéo dans le fil : sur un écran presque carré, une image
 * verticale pleine largeur dépasserait l'écran. On la garde entière, mais moins haute.
 */
export function maxMediaHeight(windowHeight: number, duo = false): number {
  // Écran extérieur de l'iPhone Duo : on doit voir le nom de l'auteur, la photo et J'aime en même
  // temps, entre l'en-tête du fil et la barre d'onglets.
  return Math.round(windowHeight * (duo ? 0.56 : 0.78));
}
