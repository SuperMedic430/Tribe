import { useMemo } from 'react';
import { View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { qrGrid } from '@/features/invite/qr';

// Un code QR doit rester sombre sur clair, avec une marge, pour être lu par tous les appareils :
// ces deux couleurs ne suivent donc pas le thème sombre.
const DARK = '#1F1A17';
const LIGHT = '#FFFFFF';
const MARGIN = 4;

/** Code QR dessiné sur l'appareil, sans passer par un service en ligne. */
export function QrCode({ value, size, label }: { value: string; size: number; label: string }) {
  const grid = useMemo(() => qrGrid(value), [value]);
  const span = grid.size + MARGIN * 2;
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label} testID="qr-code">
      <Svg width={size} height={size} viewBox={`${-MARGIN} ${-MARGIN} ${span} ${span}`}>
        <Rect x={-MARGIN} y={-MARGIN} width={span} height={span} fill={LIGHT} />
        <Path d={grid.path} fill={DARK} />
      </Svg>
    </View>
  );
}
