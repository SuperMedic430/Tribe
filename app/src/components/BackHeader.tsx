import { Pressable, StyleSheet, View } from 'react-native';

import { RetourIcon } from '@/brand/generated/icons';
import { fr } from '@/i18n/fr';
import { iconSize, space, touchTarget, useTheme } from '@/theme';

import { Text } from './Text';

/** En-tête des écrans ouverts par-dessus les onglets : flèche de retour et titre centré. */
export function BackHeader({ title, onBack }: { title?: string; onBack: () => void }) {
  const { colors } = useTheme();
  return (
    <View style={styles.root}>
      <Pressable
        onPress={onBack}
        accessibilityRole="button"
        accessibilityLabel={fr.common.back}
        hitSlop={8}
        style={styles.side}>
        <RetourIcon size={iconSize.lg} color={colors.text} />
      </Pressable>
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
});
