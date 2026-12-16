import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';

import { Text } from './Text';

type AvatarProps = {
  /** Adresse de la photo. Sans photo, on affiche l'initiale. */
  uri?: string | null;
  name: string;
  size?: number;
};

export function Avatar({ uri, name, size = 96 }: AvatarProps) {
  const { colors } = useTheme();
  const initial = Array.from(name.trim())[0]?.toUpperCase() ?? '';
  const shape = { width: size, height: size, borderRadius: size / 2 };

  return (
    <View
      style={[styles.root, shape, { backgroundColor: colors.highlight, borderColor: colors.text }]}
      accessibilityRole="image"
      accessibilityLabel={name}>
      {uri ? (
        <Image source={{ uri }} style={shape} contentFit="cover" transition={150} cachePolicy="memory" />
      ) : (
        <Text
          variant="display"
          style={{ fontSize: size * 0.45, lineHeight: size * 0.6, color: colors.onAccent }}>
          {initial}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: 'center', justifyContent: 'center', borderWidth: 2, overflow: 'hidden' },
});
