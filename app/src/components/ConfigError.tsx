import { StyleSheet, View } from 'react-native';

import { fr } from '@/i18n/fr';
import { space, useTheme } from '@/theme';

import { Text } from './Text';

/** Affiché au lieu de l'app quand la configuration (.env) est absente ou dangereuse. */
export function ConfigError({ message }: { message: string }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Text variant="title" align="center" accessibilityRole="header">
        {fr.errors.configTitle}
      </Text>
      <Text tone="muted" align="center">
        {message}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space[8], gap: space[3] },
});
