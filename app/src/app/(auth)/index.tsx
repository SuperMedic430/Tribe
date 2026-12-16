import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Logo } from '@/components/Logo';
import { Text } from '@/components/Text';
import { fr } from '@/i18n/fr';
import { space, useTheme } from '@/theme';

export default function WelcomeScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.root,
        {
          backgroundColor: colors.background,
          paddingTop: insets.top + space[12],
          paddingBottom: insets.bottom + space[6],
        },
      ]}>
      <View style={styles.top}>
        <Logo height={72} />
        <Text variant="display" align="center" accessibilityRole="header">
          {fr.welcome.title}
        </Text>
        <Text tone="muted" align="center">
          {fr.welcome.body}
        </Text>
      </View>
      <View style={styles.actions}>
        <Button label={fr.welcome.email} variant="accent" onPress={() => router.push('/courriel')} />
        <Text variant="caption" tone="muted" align="center">
          {fr.welcome.legal}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: space[6], justifyContent: 'space-between' },
  top: { alignItems: 'center', gap: space[4], marginTop: space[10] },
  actions: { gap: space[3] },
});
