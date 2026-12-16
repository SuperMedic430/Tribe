import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AccueilIcon } from '@/brand/generated/icons';
import { EmptyState } from '@/components/EmptyState';
import { Logo } from '@/components/Logo';
import { fr } from '@/i18n/fr';
import { space, useTheme } from '@/theme';

export default function HomeScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  // Le logo fait partie du contenu qui défile : il disparaît donc quand on descend dans le fil.
  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + space[4] }]}>
      <View style={styles.logo}>
        <Logo />
      </View>
      <EmptyState icon={AccueilIcon} title={fr.home.emptyTitle} body={fr.home.emptyBody} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1 },
  logo: { alignItems: 'center', paddingBottom: space[4] },
});
