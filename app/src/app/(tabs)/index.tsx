import { StyleSheet, View } from 'react-native';

import { AccueilIcon } from '@/brand/generated/icons';
import { EmptyState } from '@/components/EmptyState';
import { Logo } from '@/components/Logo';
import { PostList } from '@/components/PostList';
import { StatusCornerBand } from '@/components/StatusCornerBand';
import { useFeed } from '@/features/posts/hooks';
import { fr } from '@/i18n/fr';
import { space } from '@/theme';

export default function HomeScreen() {
  const feed = useFeed();

  // Le logo fait partie du contenu qui défile : il disparaît donc quand on descend dans le fil.
  return (
    <PostList
      query={feed}
      errorMessage={fr.home.loadError}
      header={
        // Le logo est étroit et centré : il passe à côté du coin d'état sans s'y cogner.
        <StatusCornerBand style={styles.logo} pad={false}>
          <Logo />
        </StatusCornerBand>
      }
      empty={
        <View style={styles.empty}>
          <EmptyState icon={AccueilIcon} title={fr.home.emptyTitle} body={fr.home.emptyBody} />
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  logo: { alignItems: 'center', paddingTop: space[2], paddingBottom: space[4] },
  empty: { flex: 1, minHeight: 420 },
});
