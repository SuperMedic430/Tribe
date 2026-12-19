import { StyleSheet, View } from 'react-native';

import { fr } from '@/i18n/fr';
import { space, useTheme } from '@/theme';

import { Text } from './Text';

/**
 * La ligne « Tu es à jour » du fil : au-dessus, ce qui est nouveau ; dessous, ce que j'ai déjà vu,
 * toujours là pour qui veut continuer à descendre.
 */
export function CaughtUpLine() {
  const { colors } = useTheme();
  return (
    <View style={styles.root} accessible accessibilityRole="text">
      <View style={styles.row}>
        <View style={[styles.rule, { backgroundColor: colors.border }]} />
        <View style={[styles.dot, { backgroundColor: colors.accent }]} />
        <Text variant="bodyStrong">{fr.home.caughtUpTitle}</Text>
        <View style={[styles.dot, { backgroundColor: colors.accent }]} />
        <View style={[styles.rule, { backgroundColor: colors.border }]} />
      </View>
      <Text variant="caption" tone="muted" align="center">
        {fr.home.caughtUpBody}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { paddingHorizontal: space[4], paddingTop: space[2], paddingBottom: space[5], gap: space[1] },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  rule: { flex: 1, height: 1.5, borderRadius: 1 },
  dot: { width: 6, height: 6, borderRadius: 3 },
});
