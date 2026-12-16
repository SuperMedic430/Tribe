import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { useStatusCorner } from '@/lib/status-corner';

type StatusCornerBandProps = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Où placer le contenu dans la bande quand elle est plus haute que lui. */
  justify?: 'flex-start' | 'center' | 'flex-end';
  /** Faux pour un contenu centré et étroit (le logo), qui ne touche pas le coin. */
  pad?: boolean;
};

/**
 * L'en-tête d'un écran. Sur un téléphone qui affiche l'heure et le réseau dans un coin (iPhone Duo),
 * il prend toute la hauteur de ce coin et s'arrête avant lui : rien n'est caché, ni dans l'en-tête
 * ni dans ce qui suit. Ailleurs, c'est une simple boîte.
 */
export function StatusCornerBand({ children, style, justify = 'center', pad = true }: StatusCornerBandProps) {
  const corner = useStatusCorner();
  if (corner.height === 0) return <View style={style}>{children}</View>;
  return (
    <View
      style={[
        style,
        { minHeight: corner.height, justifyContent: justify },
        pad ? { paddingRight: corner.width } : null,
      ]}>
      {children}
    </View>
  );
}
