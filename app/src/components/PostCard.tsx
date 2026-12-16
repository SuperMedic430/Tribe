import { Image } from 'expo-image';
import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type LayoutChangeEvent } from 'react-native';

import type { Post } from '@/features/posts/api';
import { formatPostDate, mediaAspectRatio } from '@/features/posts/display';
import { useMediaUrls } from '@/features/posts/hooks';
import { fr } from '@/i18n/fr';
import { radius, space, useTheme } from '@/theme';

import { Text } from './Text';
import { VideoPlayer } from './VideoPlayer';

type PostCardProps = {
  post: Post;
  /** Ce qu'on affiche au-dessus du contenu, par exemple l'auteur dans le fil. */
  header?: ReactNode;
};

/** Une publication : son texte, puis ses photos (à faire défiler) ou sa vidéo. */
export function PostCard({ post, header }: PostCardProps) {
  const { colors } = useTheme();
  const urls = useMediaUrls(post.media.map((item) => item.path));
  const [width, setWidth] = useState(0);
  const first = post.media[0];
  const ratio = first ? mediaAspectRatio(first) : 1;
  const onLayout = (event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width);

  return (
    <View style={[styles.root, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      {header}
      {post.body ? <Text>{post.body}</Text> : null}

      {first ? (
        <View
          onLayout={onLayout}
          style={[styles.media, { aspectRatio: ratio, backgroundColor: colors.border }]}>
          {urls.isError ? (
            <View style={styles.mediaError}>
              <Text tone="muted" align="center">
                {fr.post.mediaError}
              </Text>
            </View>
          ) : first.kind === 'video' ? (
            urls.data?.[first.path] ? (
              <VideoPlayer uri={urls.data[first.path] as string} style={styles.fill} />
            ) : null
          ) : (
            <ScrollView
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              scrollEnabled={post.media.length > 1}>
              {post.media.map((item, index) => (
                <Image
                  key={item.id}
                  source={urls.data?.[item.path] ? { uri: urls.data[item.path] } : null}
                  style={{ width, height: width / ratio }}
                  contentFit="cover"
                  transition={150}
                  cachePolicy="memory"
                  accessibilityLabel={fr.post.photo(index + 1, post.media.length)}
                />
              ))}
            </ScrollView>
          )}
        </View>
      ) : null}

      <View style={styles.footer}>
        <Text variant="caption" tone="muted">
          {formatPostDate(post.createdAt)}
        </Text>
        {post.media.length > 1 ? (
          <Text variant="caption" tone="muted">
            {fr.post.photos(post.media.length)}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: space[3], padding: space[4], borderRadius: radius.lg, borderWidth: 1 },
  media: { width: '100%', borderRadius: radius.md, overflow: 'hidden' },
  fill: { width: '100%', height: '100%', aspectRatio: undefined, borderRadius: 0 },
  mediaError: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space[4] },
  footer: { flexDirection: 'row', justifyContent: 'space-between' },
});
