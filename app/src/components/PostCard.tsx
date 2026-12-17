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
import { CommentsSheet } from './CommentsSheet';
import { ErrorText } from './ErrorText';
import { Text } from './Text';
import { VideoPlayer } from './VideoPlayer';

type PostCardProps = {
  post: Post;
  /** Ouvre le panneau des commentaires dès l'arrivée (depuis une notification de commentaire). */
  commentsOpenAtStart?: boolean;
  /** Appelé quand la publication n'est plus là pour moi : supprimée, ou signalée. */
  onDeleted?: () => void;
  /** Place à laisser à droite de la rangée de l'auteur (coin d'état de l'iPhone Duo). */
  topRightInset?: number;
};

/**
 * Une publication, d'un bord à l'autre : l'auteur (et « ⋯ » pour supprimer ou signaler), ses photos
 * (à faire défiler) ou sa vidéo, puis J'aime et Commenter, et le texte dessous. Un texte seul est
 * montré en grand dans un bloc teinté.
 */
export function PostCard({
  post,
  commentsOpenAtStart = false,
  onDeleted,
  topRightInset = 0,
}: PostCardProps) {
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
  // Les commentaires s'ouvrent par-dessus, dans un panneau : la publication reste visible.
  const [commentsOpen, setCommentsOpen] = useState(commentsOpenAtStart);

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

  const askMore = () => (mine ? setConfirming(true) : setReporting(true));

  const actions = (
    <View style={styles.actions}>
      <Pressable
        onPress={() => like.mutate({ postId: post.id, liked: !post.likedByMe })}
        accessibilityRole="button"
        accessibilityLabel={post.likedByMe ? fr.post.unlike : fr.post.like}
        accessibilityState={{ selected: post.likedByMe }}
        hitSlop={4}
        style={styles.action}>
        {post.likedByMe ? (
          <JaimePleinIcon size={iconSize.lg} color={colors.accent} />
        ) : (
          <JaimeIcon size={iconSize.lg} color={colors.text} />
        )}
      </Pressable>
      <Pressable
        onPress={() => setCommentsOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={post.hasComments ? fr.post.seeComments : fr.post.comment}
        hitSlop={4}
        style={styles.action}>
        <CommenterIcon size={iconSize.lg} color={colors.text} />
      </Pressable>
    </View>
  );

  return (
    <View style={styles.root}>
      <View style={[styles.top, { paddingRight: space[1] + topRightInset }]}>
        <Pressable
          onPress={openAuthor}
          accessibilityRole="button"
          accessibilityLabel={fr.post.by(name)}
          style={styles.author}>
          <Avatar uri={avatar.data} name={name} size={36} />
          <View style={styles.names}>
            <Text variant="bodyStrong" numberOfLines={1}>
              {name}
            </Text>
            <Text variant="caption" tone="muted">
              {formatPostDate(post.createdAt)}
            </Text>
          </View>
        </Pressable>
        {/* Supprimer (ma publication) ou Signaler (celle d'un autre), rangés derrière « ⋯ ». */}
        {confirming || reporting ? null : (
          <Pressable
            onPress={askMore}
            accessibilityRole="button"
            accessibilityLabel={mine ? fr.post.delete : fr.post.reportLabel(name)}
            accessibilityHint={fr.post.more}
            style={styles.more}>
            {[0, 1, 2].map((dot) => (
              <View key={dot} style={[styles.dot, { backgroundColor: colors.textMuted }]} />
            ))}
          </Pressable>
        )}
      </View>

      {first ? (
        <View
          onLayout={onLayout}
          style={[styles.media, { aspectRatio: ratio, backgroundColor: colors.surfaceSunken }]}>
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
      ) : post.body ? (
        // Texte seul : un bloc teinté d'un bord à l'autre, en plus gros.
        <View style={[styles.textBlock, { backgroundColor: colors.surfaceSunken }]}>
          <Text variant="lead">{post.body}</Text>
        </View>
      ) : null}

      <View style={styles.footer}>
        {actions}
        {post.media.length > 1 ? (
          <Text variant="caption" tone="muted">
            {fr.post.photos(post.media.length)}
          </Text>
        ) : null}
      </View>

      {first && post.body ? <Text style={styles.caption}>{post.body}</Text> : null}

      <CommentsSheet
        postId={post.id}
        postAuthorId={post.author.id}
        visible={commentsOpen}
        onClose={() => setCommentsOpen(false)}
      />

      <View style={styles.padded}>
        <ErrorText message={like.isError ? errorMessage(like.error) : null} />
      </View>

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
  // Pleine largeur, sans cadre : la photo va d'un bord à l'autre de l'écran.
  root: { paddingBottom: space[3] },
  top: { flexDirection: 'row', alignItems: 'center', paddingLeft: space[4], paddingVertical: space[2] },
  author: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space[3] },
  names: { flex: 1, gap: 2 },
  more: {
    width: touchTarget,
    height: touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  dot: { width: 4.5, height: 4.5, borderRadius: 2.25 },
  media: { width: '100%', overflow: 'hidden' },
  fill: { width: '100%', height: '100%', aspectRatio: undefined, borderRadius: 0 },
  mediaError: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space[4] },
  textBlock: { paddingHorizontal: space[5], paddingTop: space[5], paddingBottom: space[6] },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingRight: space[4],
  },
  // Seulement J'aime et Commenter, en icônes.
  actions: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space[1] },
  action: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  caption: { paddingHorizontal: space[4] },
  padded: { paddingHorizontal: space[4] },
  confirm: {
    gap: space[3],
    padding: space[4],
    marginHorizontal: space[4],
    marginTop: space[2],
    borderRadius: radius.md,
    borderWidth: 1.5,
  },
});
