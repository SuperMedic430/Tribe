import { Image } from 'expo-image';
import type { ReactElement } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { VideoIcon } from '@/brand/generated/icons';
import type { Post } from '@/features/posts/api';
import { useMediaUrls, type PostListQuery } from '@/features/posts/hooks';
import { fr } from '@/i18n/fr';
import { iconSize, radius, space, useTheme } from '@/theme';

import { Button } from './Button';
import { ErrorText } from './ErrorText';
import { Text } from './Text';

const COLUMNS = 2;
const GAP = space[2];
const SIDE = space[3];
/** Des vignettes un peu plus hautes que larges : la publication prend la place. */
const TILE_RATIO = 4 / 5;

type PostGridProps = {
  query: PostListQuery;
  /** Ce qui défile au-dessus de la grille : le profil. */
  header?: ReactElement;
  /** Ce qu'on montre quand il n'y a aucune publication. */
  empty: ReactElement;
  errorMessage: string;
  onRefresh?: () => void;
  onOpen: (post: Post) => void;
};

/** Les publications d'une personne en grille de deux colonnes. Toucher une vignette ouvre le défilement. */
export function PostGrid({ query, header, empty, errorMessage, onRefresh, onOpen }: PostGridProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const posts = query.data?.pages.flatMap((page) => page.posts) ?? [];
  const tile = Math.floor((width - SIDE * 2 - GAP * (COLUMNS - 1)) / COLUMNS);

  const refresh = () => {
    onRefresh?.();
    void query.refetch();
  };

  return (
    <FlatList
      data={posts}
      numColumns={COLUMNS}
      keyExtractor={(post) => post.id}
      renderItem={({ item }) => <Tile post={item} size={tile} onPress={() => onOpen(item)} />}
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + space[2] }]}
      columnWrapperStyle={styles.row}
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

function Tile({ post, size, onPress }: { post: Post; size: number; onPress: () => void }) {
  const { colors } = useTheme();
  const first = post.media[0];
  const urls = useMediaUrls(first?.kind === 'image' ? [first.path] : []);
  const uri = first ? urls.data?.[first.path] : undefined;
  const name = post.author.displayName || post.author.username;
  const shape = { width: size, height: Math.round(size / TILE_RATIO) };

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={fr.post.open(name)}
      style={({ pressed }) => [
        styles.tile,
        shape,
        { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.85 : 1 },
      ]}>
      {first?.kind === 'image' ? (
        <Image
          source={uri ? { uri } : null}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={150}
          cachePolicy="memory"
        />
      ) : first?.kind === 'video' ? (
        <View style={styles.center}>
          <VideoIcon size={iconSize.lg} color={colors.text} />
          <Text variant="caption" tone="muted">
            {fr.post.video}
          </Text>
          {post.body ? (
            <Text variant="caption" align="center" numberOfLines={3}>
              {post.body}
            </Text>
          ) : null}
        </View>
      ) : (
        <View style={styles.words}>
          <Text numberOfLines={7}>{post.body}</Text>
        </View>
      )}
      {post.media.length > 1 ? (
        <View style={[styles.badge, { backgroundColor: colors.background }]}>
          <Text variant="label">{fr.post.photos(post.media.length)}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingHorizontal: SIDE, paddingBottom: space[8] },
  row: { gap: GAP, marginBottom: GAP },
  tile: { borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space[2], padding: space[3] },
  words: { flex: 1, padding: space[3] },
  badge: {
    position: 'absolute',
    top: space[2],
    right: space[2],
    paddingHorizontal: space[2],
    paddingVertical: 2,
    borderRadius: radius.lg,
  },
  note: { gap: space[4], paddingTop: space[6] },
  more: { paddingVertical: space[5] },
});
