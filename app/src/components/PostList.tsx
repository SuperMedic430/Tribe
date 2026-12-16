import type { ReactElement } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { PostListQuery } from '@/features/posts/hooks';
import { postsFrom } from '@/features/posts/postsFrom';
import { fr } from '@/i18n/fr';
import { useStatusCorner } from '@/lib/status-corner';
import { space, useTheme } from '@/theme';

import { Button } from './Button';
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
};

/** Une liste de publications : tirer pour rafraîchir, et la suite se charge en descendant. */
export function PostList({ query, header, empty, errorMessage, onRefresh, startAtId }: PostListProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  // Sans en-tête, la première publication commence sous le coin d'état (iPhone Duo).
  const corner = useStatusCorner();
  const top = header ? insets.top + space[2] : Math.max(insets.top + space[2], corner.height);
  const all = query.data?.pages.flatMap((page) => page.posts) ?? [];
  const posts = postsFrom(all, startAtId);

  const refresh = () => {
    onRefresh?.();
    void query.refetch();
  };

  return (
    <FlatList
      data={posts}
      keyExtractor={(post) => post.id}
      renderItem={({ item }) => <PostCard post={item} />}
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
      }}
    />
  );
}

function Separator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingHorizontal: space[4], paddingBottom: space[8] },
  separator: { height: space[4] },
  note: { gap: space[4], paddingTop: space[6] },
  more: { paddingVertical: space[5] },
});
