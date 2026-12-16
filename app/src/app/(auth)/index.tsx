import { Link, useRouter } from 'expo-router';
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
        <Text variant="caption" tone="muted" align="center">
          {fr.legal.accept}
        </Text>
        <View style={styles.links}>
          <Link href={{ pathname: '/legal/[document]', params: { document: 'conditions' } }}>
            <Text variant="caption" style={styles.link}>
              {fr.legal.termsLink}
            </Text>
          </Link>
          <Link href={{ pathname: '/legal/[document]', params: { document: 'confidentialite' } }}>
            <Text variant="caption" style={styles.link}>
              {fr.legal.privacyLink}
            </Text>
          </Link>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: space[6], justifyContent: 'space-between' },
  top: { alignItems: 'center', gap: space[4], marginTop: space[10] },
  actions: { gap: space[3] },
  links: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    columnGap: space[5],
    rowGap: space[2],
  },
  link: { textDecorationLine: 'underline' },
});
