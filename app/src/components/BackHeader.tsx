import { Pressable, StyleSheet, View } from 'react-native';

import { RetourIcon } from '@/brand/generated/icons';
import { fr } from '@/i18n/fr';
import { useStatusCorner } from '@/lib/status-corner';
import { iconSize, space, touchTarget, useTheme } from '@/theme';

import { StatusCornerBand } from './StatusCornerBand';
import { Text } from './Text';

/** En-tête des écrans ouverts par-dessus les onglets : flèche de retour et titre centré. */
export function BackHeader({ title, onBack }: { title?: string; onBack: () => void }) {
  const { colors } = useTheme();
  const corner = useStatusCorner();
  const back = (
    <Pressable
      onPress={onBack}
      accessibilityRole="button"
      accessibilityLabel={fr.common.back}
      hitSlop={8}
      style={styles.side}>
      <RetourIcon size={iconSize.lg} color={colors.text} />
    </Pressable>
  );

  // Coin d'état (iPhone Duo) : la flèche, puis le titre dessous à gauche, le tout à côté du coin.
  if (corner.width > 0 && title) {
    return (
      <StatusCornerBand style={styles.stacked} justify="flex-start">
        {back}
        <Text variant="display" accessibilityRole="header" numberOfLines={2} style={styles.stackedTitle}>
          {title}
        </Text>
      </StatusCornerBand>
    );
  }

  return (
    <View style={styles.root}>
      {back}
      <Text
        variant="display"
        align="center"
        accessibilityRole="header"
        numberOfLines={1}
        style={styles.title}>
        {title ?? ''}
      </Text>
      <View style={styles.side} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space[3], paddingTop: space[2] },
  side: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1 },
  stacked: { paddingLeft: space[3], paddingTop: space[2], gap: space[1] },
  stackedTitle: { paddingLeft: space[2] },
});
