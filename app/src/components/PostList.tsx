import { useEffect, useRef, useState, type ReactElement, type RefObject } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Post } from '@/features/posts/api';
import { caughtUpIndex } from '@/features/posts/caught-up';
import type { PostListQuery } from '@/features/posts/hooks';
import { postsFrom } from '@/features/posts/postsFrom';
import { fr } from '@/i18n/fr';
import { useStatusCorner } from '@/lib/status-corner';
import { space, useTheme } from '@/theme';

import { Button } from './Button';
import { CaughtUpLine } from './CaughtUpLine';
import { ErrorText } from './ErrorText';
import { PostCard } from './PostCard';
import { Text } from './Text';

type PostListProps = {
  query: PostListQuery;
  /** Ce qui défile au-dessus des publications : logo, profil… */
  header?: ReactElement;
  /** Ce qu'on montre quand il n'y a aucune publication. */
  empty: ReactElement;
  errorMessage: string;
  /** Appelé aussi quand on tire pour rafraîchir, pour recharger le reste de l'écran. */
  onRefresh?: () => void;
  /** Commence la liste à cette publication : ce qui est plus récent reste au-dessus, hors de l'écran. */
  startAtId?: string;
  /** Place à laisser à droite du haut de la première publication (coin d'état de l'iPhone Duo). */
  firstPostRightInset?: number;
  /**
   * Le fil : ce que j'avais déjà vu à ma dernière visite (date). Une ligne « Tu es à jour » est
   * posée devant la première publication déjà vue ; les plus anciennes restent dessous.
   */
  seenUntil?: string | null;
  /** Appelé quand je suis descendu jusqu'à ce que j'avais déjà vu (ou jusqu'au bout). */
  onCaughtUp?: () => void;
  /** Pour ramener la liste tout en haut de l'extérieur. */
  listRef?: RefObject<FlatList<Post> | null>;
  /** Où en est le défilement (en points depuis le haut). */
  onScrollY?: (y: number) => void;
};

/** Une liste de publications, pleine largeur : tirer pour rafraîchir, et la suite se charge en descendant. */
export function PostList({
  query,
  header,
  empty,
  errorMessage,
  onRefresh,
  startAtId,
  firstPostRightInset = 0,
  seenUntil = null,
  onCaughtUp,
  listRef,
  onScrollY,
}: PostListProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  // Sans en-tête, la première publication commence sous le coin d'état (iPhone Duo).
  const corner = useStatusCorner();
  const top = header ? insets.top + space[2] : Math.max(insets.top + space[2], corner.height);
  const all = query.data?.pages.flatMap((page) => page.posts) ?? [];
  const posts = postsFrom(all, startAtId);
  const lineIndex = caughtUpIndex(posts, seenUntil);

  // La liste garde le même guetteur toute sa vie : il lit la place de la ligne au moment voulu.
  const watch = useRef({ lineIndex, onCaughtUp });
  useEffect(() => {
    watch.current = { lineIndex, onCaughtUp };
  });
  const [onViewable] = useState(() => ({ viewableItems }: { viewableItems: { index?: number | null }[] }) => {
    const line = watch.current.lineIndex;
    if (line > 0 && viewableItems.some((item) => typeof item.index === 'number' && item.index >= line)) {
      watch.current.onCaughtUp?.();
    }
  });

  const refresh = () => {
    onRefresh?.();
    void query.refetch();
  };

  return (
    <FlatList
      data={posts}
      keyExtractor={(post) => post.id}
      ref={listRef}
      scrollEventThrottle={64}
      onScroll={onScrollY ? (event) => onScrollY(event.nativeEvent.contentOffset.y) : undefined}
      renderItem={({ item, index }) => (
        <>
          {index === lineIndex ? <CaughtUpLine /> : null}
          <PostCard post={item} topRightInset={index === 0 && header ? firstPostRightInset : 0} />
        </>
      )}
      onViewableItemsChanged={onViewable}
      viewabilityConfig={VIEWABILITY}
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[styles.content, { paddingTop: top }]}
      ItemSeparatorComponent={Separator}
      ListHeaderComponent={header}
      ListEmptyComponent={
        query.isPending ? undefined : query.isError ? (
          <View style={styles.note}>
            <ErrorText message={errorMessage} />
            <Button label={fr.common.retry} variant="secondary" onPress={refresh} />
          </View>
        ) : (
          empty
        )
      }
      ListFooterComponent={
        query.isFetchingNextPage ? (
          <Text tone="muted" align="center" style={styles.more}>
            {fr.post.loadingMore}
          </Text>
        ) : undefined
      }
      refreshControl={
        <RefreshControl
          refreshing={query.isRefetching && !query.isFetchingNextPage}
          onRefresh={refresh}
          tintColor={colors.text}
        />
      }
      onEndReachedThreshold={0.6}
      onEndReached={() => {
        if (query.hasNextPage && !query.isFetchingNextPage) void query.fetchNextPage();
        // Arrivé tout au bout : il ne reste rien de nouveau à voir.
        else if (!query.hasNextPage && posts.length > 0) onCaughtUp?.();
      }}
    />
  );
}

// Une publication compte comme « à l'écran » dès qu'on en voit un peu.
const VIEWABILITY = { itemVisiblePercentThreshold: 10 };

function Separator() {
  const { colors } = useTheme();
  return <View style={[styles.separator, { backgroundColor: colors.border }]} />;
}

const styles = StyleSheet.create({
  // Les publications vont d'un bord à l'autre : pas de marge sur les côtés.
  content: { flexGrow: 1, paddingBottom: space[8] },
  separator: { height: StyleSheet.hairlineWidth, marginBottom: space[3] },
  note: { gap: space[4], paddingTop: space[6], paddingHorizontal: space[4] },
  more: { paddingVertical: space[5] },
});
