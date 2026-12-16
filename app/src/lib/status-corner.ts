import { Platform, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Screen = { os: string; width: number; height: number; insetRight: number };

// Écran extérieur de l'iPhone Duo (466 × 678 points) : l'heure et le réseau sont affichés dans une
// pastille en haut à droite, par-dessus l'app. On garde cette zone libre de tout bouton.
const DUO_OUTER = { minWidth: 440, maxWidth: 480, maxHeight: 720, clearance: 80 };

/** Largeur à laisser libre en haut à droite de l'écran, en points. */
export function topRightClearance({ os, width, height, insetRight }: Screen): number {
  if (insetRight > 0) return insetRight;
  if (os !== 'ios') return 0;
  const duoOuter =
    width >= DUO_OUTER.minWidth && width <= DUO_OUTER.maxWidth && height <= DUO_OUTER.maxHeight;
  return duoOuter ? DUO_OUTER.clearance : 0;
}

export function useTopRightClearance(): number {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  return topRightClearance({ os: Platform.OS, width, height, insetRight: insets.right });
}
