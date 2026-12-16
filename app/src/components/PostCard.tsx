import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
  type LayoutChangeEvent,
} from 'react-native';

import { useSession } from '@/auth/SessionProvider';
import { CommenterIcon, JaimeIcon, JaimePleinIcon } from '@/brand/generated/icons';
import type { Post } from '@/features/posts/api';
import { formatPostDate, mediaAspectRatio } from '@/features/posts/display';
import { useDeletePost, useMediaUrls, useReportPost, useToggleLike } from '@/features/posts/hooks';
import { useAvatarUrl } from '@/features/profile/hooks';
import { fr } from '@/i18n/fr';
import { errorMessage } from '@/lib/errors';
import { maxMediaHeight } from '@/lib/status-corner';
import { iconSize, radius, space, touchTarget, useTheme } from '@/theme';

import { Avatar } from './Avatar';
import { Button } from './Button';
import { ErrorText } from './ErrorText';
import { Text } from './Text';
import { VideoPlayer } from './VideoPlayer';

type PostCardProps = {
  post: Post;
  /** Sur l'écran de la publication elle-même, le bouton « Commenter » n'ouvre rien de plus. */
  standalone?: boolean;
  /** Appelé quand la publication n'est plus là pour moi : supprimée, ou signalée. */
  onDeleted?: () => void;
};

/** Une publication : son auteur, son texte, ses photos (à faire défiler) ou sa vidéo, puis J'aime et Commenter. */
export function PostCard({ post, standalone = false, onDeleted }: PostCardProps) {
  const router = useRouter();
  const { colors } = useTheme();
  const { session } = useSession();
  const mine = session?.user.id === post.author.id;
  const avatar = useAvatarUrl(post.author.avatarPath);
  const urls = useMediaUrls(post.media.map((item) => item.path));
  const like = useToggleLike();
  const remove = useDeletePost();
  const report = useReportPost();
  const [confirming, setConfirming] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [width, setWidth] = useState(0);

  const name = post.author.displayName || post.author.username;
  const first = post.media[0];
  const window = useWindowDimensions();
  const natural = first ? mediaAspectRatio(first) : 1;
  // Sur un écran presque carré, une image verticale est montrée en entier, mais moins haute.
  const ratio = width > 0 ? Math.max(natural, width / maxMediaHeight(window.height)) : natural;
  const onLayout = (event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width);
  const openAuthor = () =>
    mine
      ? router.navigate('/profil')
      : router.push({ pathname: '/personne/[id]', params: { id: post.author.id } });
  const openPost = () => router.push({ pathname: '/publication/[id]', params: { id: post.id } });

  return (
    <View style={[styles.root, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Pressable
        onPress={openAuthor}
        accessibilityRole="button"
        accessibilityLabel={fr.post.by(name)}
        style={styles.author}>
        <Avatar uri={avatar.data} name={name} size={40} />
        <View style={styles.names}>
          <Text variant="bodyStrong" numberOfLines={1}>
            {name}
          </Text>
          <Text variant="caption" tone="muted">
            {formatPostDate(post.createdAt)}
          </Text>
        </View>
      </Pressable>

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
                  // Dans un carrousel, une photo d'une autre orientation que la première est montrée
                  // en entier plutôt que recadrée.
                  contentFit={Math.abs(mediaAspectRatio(item) - ratio) < 0.02 ? 'cover' : 'contain'}
                  transition={150}
                  cachePolicy="memory"
                  accessibilityLabel={fr.post.photo(index + 1, post.media.length)}
                />
              ))}
            </ScrollView>
          )}
        </View>
      ) : null}
      {post.media.length > 1 ? (
        <Text variant="caption" tone="muted" align="center">
          {fr.post.photos(post.media.length)}
        </Text>
      ) : null}

      <View style={styles.actions}>
        <Pressable
          onPress={() => like.mutate({ postId: post.id, liked: !post.likedByMe })}
          accessibilityRole="button"
          accessibilityLabel={post.likedByMe ? fr.post.unlike : fr.post.like}
          accessibilityState={{ selected: post.likedByMe }}
          hitSlop={6}
          style={styles.action}>
          {post.likedByMe ? (
            <JaimePleinIcon size={iconSize.lg} color={colors.accent} />
          ) : (
            <JaimeIcon size={iconSize.lg} color={colors.text} />
          )}
          <Text variant="caption" tone={post.likedByMe ? 'accent' : 'default'}>
            {fr.post.like}
          </Text>
        </Pressable>
        {standalone ? null : (
          <Pressable
            onPress={openPost}
            accessibilityRole="button"
            accessibilityLabel={post.hasComments ? fr.post.seeComments : fr.post.comment}
            hitSlop={6}
            style={styles.action}>
            <CommenterIcon size={iconSize.lg} color={colors.text} />
            <Text variant="caption">{post.hasComments ? fr.post.comments : fr.post.comment}</Text>
          </Pressable>
        )}
        <View style={styles.spacer} />
        {mine && !confirming ? (
          <Pressable
            onPress={() => setConfirming(true)}
            accessibilityRole="button"
            accessibilityLabel={fr.post.delete}
            hitSlop={6}
            style={styles.action}>
            <Text variant="caption" tone="muted">
              {fr.post.delete}
            </Text>
          </Pressable>
        ) : null}
        {!mine && !reporting ? (
          <Pressable
            onPress={() => setReporting(true)}
            accessibilityRole="button"
            accessibilityLabel={fr.post.reportLabel(name)}
            hitSlop={6}
            style={styles.action}>
            <Text variant="caption" tone="muted">
              {fr.post.report}
            </Text>
          </Pressable>
        ) : null}
      </View>

      <ErrorText message={like.isError ? errorMessage(like.error) : null} />

      {confirming ? (
        <View style={[styles.confirm, { borderColor: colors.accent }]}>
          <Text variant="bodyStrong">{fr.post.deleteTitle}</Text>
          <Text>{fr.post.deleteBody}</Text>
          <ErrorText message={remove.isError ? errorMessage(remove.error) : null} />
          <Button
            label={fr.post.deleteConfirm}
            variant="accent"
            loading={remove.isPending}
            onPress={() => remove.mutate(post, { onSuccess: onDeleted })}
          />
          <Button
            label={fr.common.cancel}
            variant="ghost"
            disabled={remove.isPending}
            onPress={() => setConfirming(false)}
          />
        </View>
      ) : null}

      {reporting ? (
        <View style={[styles.confirm, { borderColor: colors.accent }]}>
          <Text variant="bodyStrong">{fr.post.reportTitle}</Text>
          <Text>{fr.post.reportBody}</Text>
          <ErrorText message={report.isError ? errorMessage(report.error) : null} />
          <Button
            label={fr.post.reportConfirm}
            variant="accent"
            loading={report.isPending}
            onPress={() => report.mutate(post.id, { onSuccess: onDeleted })}
          />
          <Button
            label={fr.common.cancel}
            variant="ghost"
            disabled={report.isPending}
            onPress={() => setReporting(false)}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: space[3], padding: space[4], borderRadius: radius.lg, borderWidth: 1 },
  author: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  names: { flex: 1, gap: 2 },
  media: { width: '100%', borderRadius: radius.md, overflow: 'hidden' },
  fill: { width: '100%', height: '100%', aspectRatio: undefined, borderRadius: 0 },
  mediaError: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space[4] },
  // Trois actions doivent tenir sur un petit écran : des mots courts.
  actions: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  action: { flexDirection: 'row', alignItems: 'center', gap: space[2], minHeight: touchTarget },
  spacer: { flex: 1 },
  confirm: { gap: space[3], padding: space[4], borderRadius: radius.md, borderWidth: 1.5 },
});
