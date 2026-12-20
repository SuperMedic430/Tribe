import { useNavigation } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { AppState, StyleSheet, View, type FlatList } from 'react-native';

import { useSession } from '@/auth/SessionProvider';

import { AccueilIcon } from '@/brand/generated/icons';
import { EmptyState } from '@/components/EmptyState';
import { HomeScenes } from '@/components/HomeScenes';
import { Logo } from '@/components/Logo';
import { PostList } from '@/components/PostList';
import type { Post } from '@/features/posts/api';
import { useCaughtUp } from '@/features/posts/caught-up';
import { useFeed } from '@/features/posts/hooks';
import { fr } from '@/i18n/fr';
import { useStatusCorner } from '@/lib/status-corner';
import { space } from '@/theme';

// La barre du haut : le logo à gauche, les scènes animées à sa droite.
const BAR = 52;
// iPhone Duo : avec la marge du haut de la liste, la première publication commence à 108 points,
// et sa photo sous le coin d'état (164 points), pour que la pastille de l'heure ne la cache jamais.
const DUO_HEADER = 100;
// Revenir dans l'app après cette absence compte comme une nouvelle visite : le fil se recharge et
// remonte tout en haut. Plus court, on garde sa place (un coup d'œil à un texto, par exemple).
const AWAY_MS = 5 * 60 * 1000;

export default function HomeScreen() {
  const feed = useFeed();
  const corner = useStatusCorner();
  const [sceneWidth, setSceneWidth] = useState(0);
  const { session } = useSession();
  const list = useRef<FlatList<Post>>(null);
  const newest = feed.data?.pages[0]?.posts[0]?.createdAt ?? null;
  const { seenUntil, markCaughtUp, restart } = useCaughtUp(session?.user.id, newest);
  const { refetch } = feed;
  const navigation = useNavigation();
  // Où en est le fil : en haut, un appui sur Accueil rafraîchit au lieu de remonter.
  const scrollY = useRef(0);

  // Appuyer sur Accueil quand on y est déjà : remonte tout en haut du fil (le geste habituel sur
  // iPhone). Déjà en haut, un autre appui recharge le fil.
  useEffect(() => {
    const tabs = navigation as unknown as {
      addListener: (type: 'tabPress', callback: () => void) => () => void;
      isFocused: () => boolean;
    };
    return tabs.addListener('tabPress', () => {
      if (!tabs.isFocused()) return;
      if (scrollY.current > 4) {
        list.current?.scrollToOffset({ offset: 0, animated: true });
        return;
      }
      restart();
      void refetch();
    });
  }, [navigation, refetch, restart]);

  // À chaque ouverture, on arrive en haut du fil, sur les dernières publications.
  useEffect(() => {
    let leftAt: number | null = null;
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') {
        leftAt ??= Date.now();
        return;
      }
      const away = leftAt === null ? 0 : Date.now() - leftAt;
      leftAt = null;
      if (away < AWAY_MS) return;
      list.current?.scrollToOffset({ offset: 0, animated: false });
      restart();
      void refetch();
    });
    return () => subscription.remove();
  }, [refetch, restart]);

  // Le logo fait partie du contenu qui défile : il disparaît donc quand on descend dans le fil.
  return (
    <PostList
      query={feed}
      errorMessage={fr.home.loadError}
      firstPostRightInset={corner.width}
      listRef={list}
      onScrollY={(y) => {
        scrollY.current = y;
      }}
      seenUntil={seenUntil}
      onCaughtUp={markCaughtUp}
      onRefresh={restart}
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
