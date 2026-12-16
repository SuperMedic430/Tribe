import type { ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useStatusCorner } from '@/lib/status-corner';
import { space, useTheme } from '@/theme';

import { StatusCornerBand } from './StatusCornerBand';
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
  const corner = useStatusCorner();
  return (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      {title ? (
        <StatusCornerBand style={styles.header} justify="flex-end">
          <Text variant="display" align={corner.width > 0 ? 'left' : 'center'} accessibilityRole="header">
            {title}
          </Text>
        </StatusCornerBand>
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
