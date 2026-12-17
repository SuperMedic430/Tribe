import { StyleSheet, View } from 'react-native';

import { AccueilIcon } from '@/brand/generated/icons';
import { EmptyState } from '@/components/EmptyState';
import { Logo } from '@/components/Logo';
import { PostList } from '@/components/PostList';
import { useFeed } from '@/features/posts/hooks';
import { fr } from '@/i18n/fr';
import { useStatusCorner } from '@/lib/status-corner';
import { space } from '@/theme';

// Avec la marge du haut de la liste, la première carte commence à 92 points : sa photo commence
// sous le coin d'état (158 points), pour que la pastille de l'heure ne la cache jamais.
const DUO_HEADER = 84;

export default function HomeScreen() {
  const feed = useFeed();
  const corner = useStatusCorner();

  // Le logo fait partie du contenu qui défile : il disparaît donc quand on descend dans le fil.
  return (
    <PostList
      query={feed}
      errorMessage={fr.home.loadError}
      header={
        // iPhone Duo : le logo se range à gauche du coin d'état, et le fil commence tout de suite
        // dessous. Le haut de la première carte (auteur, date) tient à gauche du coin ; son texte
        // commence plus bas que lui.
        <View style={corner.width > 0 ? styles.logoCorner : styles.logo}>
          <Logo />
        </View>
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
  logoCorner: { height: DUO_HEADER, justifyContent: 'center', paddingLeft: space[1] },
  empty: { flex: 1, minHeight: 420 },
});
