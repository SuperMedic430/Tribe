import { Image } from 'expo-image';

import { useTheme } from '@/theme';

// Le logo est dessiné, pas écrit dans une police : on affiche l'image du kit de marque.
const sources = {
  light: require('../../assets/brand/tribe-logo.png'),
  dark: require('../../assets/brand/tribe-logo-clair.png'),
} as const;

const RATIO = 500 / 208;

export function Logo({ height = 40 }: { height?: number }) {
  const { scheme } = useTheme();
  return (
    <Image
      source={sources[scheme]}
      style={{ height, width: height * RATIO }}
      contentFit="contain"
      accessibilityRole="image"
      accessibilityLabel="Tribe"
    />
  );
}
