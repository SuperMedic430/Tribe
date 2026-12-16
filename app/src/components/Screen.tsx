import type { ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { space, useTheme } from '@/theme';

import { Text } from './Text';

type ScreenProps = {
  /** Titre peint en haut de l'écran. Sans titre, l'écran gère lui-même son en-tête. */
  title?: string;
  children: ReactNode;
  style?: ViewStyle;
};

/** Le cadre commun des écrans : couleur de fond, marges sûres et titre. */
export function Screen({ title, children, style }: ScreenProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      {title ? (
        <View style={styles.header}>
          <Text variant="display" align="center" accessibilityRole="header">
            {title}
          </Text>
        </View>
      ) : null}
      <View style={[styles.content, style]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: space[5], paddingTop: space[4], paddingBottom: space[2] },
  content: { flex: 1 },
});
