import { StyleSheet, View } from 'react-native';

import { fr } from '@/i18n/fr';
import { space, useTheme } from '@/theme';

import { Button } from './Button';
import { Text } from './Text';

/** Écran affiché quand un chargement indispensable a échoué. */
export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Text variant="title" align="center">
        {message}
      </Text>
      <Button label={fr.common.retry} onPress={onRetry} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space[8], gap: space[5] },
});
