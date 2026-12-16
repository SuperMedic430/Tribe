import { Link } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { fr } from '@/i18n/fr';
import { space } from '@/theme';

export default function NotFoundScreen() {
  return (
    <Screen title={fr.notFound.title}>
      <View style={styles.root}>
        <Link href="/" replace>
          <Text variant="bodyStrong" tone="accent">
            {fr.notFound.back}
          </Text>
        </Link>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space[8] },
});
