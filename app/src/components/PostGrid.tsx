import { Image } from 'expo-image';
import type { ReactElement } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { VideoIcon } from '@/brand/generated/icons';
import { tokens } from '@/brand/generated/tokens';
import type { Post } from '@/features/posts/api';
import { boardColumns, type BoardTile } from '@/features/posts/board';
import { useMediaUrls, type PostListQuery } from '@/features/posts/hooks';
import { matchesFilter, type PostFilter } from '@/features/posts/kinds';
import { fr } from '@/i18n/fr';
import { fontSize, iconSize, radius, space, useTheme } from '@/theme';

import { Button } from './Button';
import { ErrorText } from './ErrorText';
import { Text } from './Text';

/** Deux colonnes sur un téléphone, trois sur un grand écran (Duo déplié, tablette). */
const columnsFor = (width: number) => (width >= 700 ? 3 : 2);
const GAP = space[2];
/** La marge de côté de la grille : un en-tête pleine largeur la compense. */
export const GRID_SIDE = space[3];
const SIDE = GRID_SIDE;

/** Le board entier est une seule ligne de la liste : l'en-tête, le rafraîchissement et la suite restent ceux de la liste. */
const BOARD = ['board'];

type PostGridProps = {
  query: PostListQuery;
  /** Ce qui défile au-dessus de la grille : le profil. */
  header?: ReactElement;
  /** Ce qu'on montre quand il n'y a aucune publication. */
  empty: ReactElement;
  errorMessage: string;
  onRefresh?: () => void;
  onOpen: (post: Post) => void;
  /** Vrai quand l'en-tête dessine lui-même le haut de l'écran (une image de fond, par exemple). */
  headerUnderStatusBar?: boolean;
  /** Filtre rapide du profil : seulement les photos, les vidéos ou les textes. */
  filter?: PostFilter;
};

/**
 * Les publications d'une personne en « board » : deux colonnes de tuiles de hauteurs variées,
 * une forme par type (photo, vidéo, quelques mots, long texte). Toucher une tuile ouvre le défilement.
 */
export function PostGrid({
  query,
  header,
  empty,
  errorMessage,
  onRefresh,
  onOpen,
  headerUnderStatusBar = false,
  filter = 'all',
}: PostGridProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const posts = (query.data?.pages.flatMap((page) => page.posts) ?? []).filter((post) =>
    matchesFilter(post, filter),
  );
  const count = columnsFor(width);
  const column = Math.floor((width - SIDE * 2 - GAP * (count - 1)) / count);
  const columns = boardColumns(posts, column, count, GAP);

  const refresh = () => {
    onRefresh?.();
    void query.refetch();
  };

  return (
    <FlatList
      data={posts.length > 0 ? BOARD : []}
      keyExtractor={(item) => item}
      renderItem={() => (
        <View style={styles.board}>
          {columns.map((tiles, index) => (
            <View key={index} style={[styles.column, { width: column }]}>
              {tiles.map((tile) => (
                <Tile key={tile.post.id} tile={tile} onPress={() => onOpen(tile.post)} />
              ))}
            </View>
          ))}
        </View>
      )}
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.content,
        { paddingTop: headerUnderStatusBar ? 0 : insets.top + space[2] },
      ]}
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

function Tile({ tile, onPress }: { tile: BoardTile; onPress: () => void }) {
  const { colors } = useTheme();
  const { post } = tile;
  const first = post.media[0];
  const urls = useMediaUrls(tile.kind === 'photo' && first ? [first.path] : []);
  const uri = first ? urls.data?.[first.path] : undefined;
  const name = post.author.displayName || post.author.username;
  // Trois papiers pour les quelques mots : ocre rouge, ocre jaune, calcaire.
  const papers = [
    { backgroundColor: colors.accent, color: colors.onAccent },
    { backgroundColor: colors.highlight, color: tokens.color.light.text },
    { backgroundColor: colors.surfaceSunken, color: colors.text },
  ] as const;
  const paper = tile.kind === 'quote' ? papers[tile.paper] : undefined;
  const fixed = tile.kind === 'photo' || tile.kind === 'video';

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={fr.post.open(name)}
      style={({ pressed }) => [
        styles.tile,
        fixed ? { height: tile.height } : undefined,
        {
          backgroundColor:
            paper?.backgroundColor ?? (tile.kind === 'video' ? tokens.color.dark.background : colors.surface),
          borderColor: colors.border,
          opacity: pressed ? 0.85 : 1,
        },
      ]}>
      {tile.kind === 'photo' ? (
        <Image
          source={uri ? { uri } : null}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={150}
          cachePolicy="memory"
        />
      ) : tile.kind === 'video' ? (
        <View style={styles.center}>
          <VideoIcon size={iconSize.lg} color={tokens.color.dark.text} />
          {post.body ? (
            <Text
              variant="caption"
              align="center"
              numberOfLines={3}
              style={{ color: tokens.color.dark.text }}>
              {post.body}
            </Text>
          ) : null}
        </View>
      ) : tile.kind === 'quote' ? (
        <View style={styles.quote}>
          <Text variant="display" style={[styles.quoteText, { color: paper?.color }]}>
            {post.body}
          </Text>
        </View>
      ) : (
        <View style={styles.words}>
          <Text numberOfLines={9}>{post.body}</Text>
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
  board: { flexDirection: 'row', gap: GAP, alignItems: 'flex-start' },
  column: { gap: GAP },
  tile: { borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space[2], padding: space[3] },
  words: { padding: space[3] },
  quote: { paddingHorizontal: space[3], paddingVertical: space[5] },
  quoteText: { fontSize: fontSize.xl, lineHeight: fontSize.xl * 1.15 },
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
