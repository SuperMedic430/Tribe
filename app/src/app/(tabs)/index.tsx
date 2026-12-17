import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AccueilIcon } from '@/brand/generated/icons';
import { EmptyState } from '@/components/EmptyState';
import { HomeScenes } from '@/components/HomeScenes';
import { Logo } from '@/components/Logo';
import { PostList } from '@/components/PostList';
import { useFeed } from '@/features/posts/hooks';
import { fr } from '@/i18n/fr';
import { useStatusCorner } from '@/lib/status-corner';
import { space } from '@/theme';

// La barre du haut : le logo à gauche, les scènes animées à sa droite.
const BAR = 52;
// iPhone Duo : avec la marge du haut de la liste, la première publication commence à 108 points,
// et sa photo sous le coin d'état (164 points), pour que la pastille de l'heure ne la cache jamais.
const DUO_HEADER = 100;

export default function HomeScreen() {
  const feed = useFeed();
  const corner = useStatusCorner();
  const [sceneWidth, setSceneWidth] = useState(0);

  // Le logo fait partie du contenu qui défile : il disparaît donc quand on descend dans le fil.
  return (
    <PostList
      query={feed}
      errorMessage={fr.home.loadError}
      firstPostRightInset={corner.width}
      header={
        <View style={corner.width > 0 ? styles.headerCorner : styles.header}>
          <View style={styles.bar}>
            <View style={styles.logo}>
              <Logo />
            </View>
            {/* iPhone Duo : les scènes s'arrêtent avant le coin d'état. */}
            <View
              style={[styles.scenes, { marginRight: corner.width > 0 ? corner.width + space[2] : 0 }]}
              onLayout={(event) => setSceneWidth(Math.round(event.nativeEvent.layout.width))}>
              <HomeScenes width={sceneWidth} height={BAR} />
            </View>
          </View>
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
  header: { paddingBottom: space[2] },
  headerCorner: { height: DUO_HEADER },
  bar: { height: BAR, flexDirection: 'row', alignItems: 'center' },
  logo: { paddingLeft: space[4], paddingRight: space[2] },
  scenes: { flex: 1, height: BAR },
  empty: { flex: 1, minHeight: 420, paddingHorizontal: space[4] },
});
