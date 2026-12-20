import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useRef, useState, type ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { useSession } from '@/auth/SessionProvider';
import { CommenterIcon, JaimeIcon, JaimePleinIcon } from '@/brand/generated/icons';
import Svg, { Path } from 'react-native-svg';
import type { Liker, Post } from '@/features/posts/api';
import { formatAgo, mediaAspectRatio } from '@/features/posts/display';
import { useMediaUrls, usePostLikers, useToggleLike } from '@/features/posts/hooks';
import { useAvatarUrl } from '@/features/profile/hooks';
import { fr } from '@/i18n/fr';
import { errorMessage } from '@/lib/errors';
import { maxMediaHeight, useStatusCorner } from '@/lib/status-corner';
import { space, touchTarget, useTheme } from '@/theme';

import { Avatar } from './Avatar';
import { CommentsSheet } from './CommentsSheet';
import { ErrorText } from './ErrorText';
import { LikersSheet } from './LikersSheet';
import { PostOptionsSheet } from './PostOptionsSheet';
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
 * Une publication, d'un bord à l'autre : l'auteur (et « ⋯ » qui ouvre un petit menu par-dessus :
 * modifier la légende, supprimer ou signaler), ses photos (à faire défiler) ou sa vidéo, puis
 * J'aime et Commenter, et le texte dessous. Un texte seul est montré en grand dans un bloc teinté.
 * Toucher deux fois une photo (ou un texte seul) l'aime.
 */
export function PostCard({ post, commentsOpenAtStart = false, onDeleted, topRightInset = 0 }: PostCardProps) {
  const router = useRouter();
  const { colors } = useTheme();
  const { session } = useSession();
  const mine = session?.user.id === post.author.id;
  const avatar = useAvatarUrl(post.author.avatarPath);
  const urls = useMediaUrls(post.media.map((item) => item.path));
  const like = useToggleLike();
  // Sur MES publications : qui a aimé (des noms, jamais de chiffre). Rien n'est demandé sinon.
  const likers = usePostLikers(post.id, mine);
  const [likersOpen, setLikersOpen] = useState(false);
  // Le menu « ⋯ ». Le numéro change à chaque ouverture : le panneau repart toujours du menu.
  const [options, setOptions] = useState({ open: false, turn: 0 });
  const [width, setWidth] = useState(0);
  // La photo du carrousel qu'on regarde : le point allumé sous la photo.
  const [page, setPage] = useState(0);
  // Les commentaires s'ouvrent par-dessus, dans un panneau : la publication reste visible.
  const [commentsOpen, setCommentsOpen] = useState(commentsOpenAtStart);

  const name = post.author.displayName || post.author.username;
  const first = post.media[0];
  const window = useWindowDimensions();
  const duo = useStatusCorner().height > 0;
  const natural = first ? mediaAspectRatio(first) : 1;
  // Sur un écran presque carré, une image verticale est montrée en entier, mais moins haute.
  const ratio = width > 0 ? Math.max(natural, width / maxMediaHeight(window.height, duo)) : natural;
  const onLayout = (event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width);
  const openAuthor = () =>
    mine
      ? router.navigate('/profil')
      : router.push({ pathname: '/personne/[id]', params: { id: post.author.id } });

  // Toucher deux fois aime la publication (sans jamais retirer un J'aime), et un cœur le confirme.
  const burst = useSharedValue(0);
  const reduceMotion = useReducedMotion();
  const likeByDoubleTap = () => {
    if (!post.likedByMe) like.mutate({ postId: post.id, liked: true });
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
    burst.value = reduceMotion
      ? withSequence(withTiming(1, { duration: 0 }), withDelay(600, withTiming(0, { duration: 0 })))
      : withSequence(
          // Le cœur surgit en dépassant un peu sa taille, tient un instant, puis s'efface.
          withTiming(1, { duration: 200, easing: Easing.out(Easing.back(2.2)) }),
          withDelay(380, withTiming(0, { duration: 220 })),
        );
  };
  const burstStyle = useAnimatedStyle(() => ({
    opacity: Math.max(0, Math.min(1, burst.value * 1.4)),
    transform: [{ scale: 0.4 + burst.value * 0.6 }],
  }));
  const heart = (
    <Animated.View pointerEvents="none" style={[styles.burst, burstStyle]}>
      <JaimePleinIcon size={96} color={colors.accent} />
    </Animated.View>
  );

  const comments = post.commentCount;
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
          <JaimePleinIcon size={ACTION_ICON} color={colors.accent} />
        ) : (
          <JaimeIcon size={ACTION_ICON} color={colors.text} />
        )}
      </Pressable>
      <Pressable
        onPress={() => setCommentsOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={comments > 0 ? fr.post.seeCommentsCount(comments) : fr.post.comment}
        hitSlop={4}
        style={[styles.action, comments > 0 ? styles.actionWithCount : null]}>
        {/* Le point ocre n'apparaît que s'il y a des commentaires, avec leur nombre à côté. */}
        {comments > 0 ? (
          <CommenterIcon size={ACTION_ICON} color={colors.text} />
        ) : (
          <EmptyBubbleIcon size={ACTION_ICON} color={colors.text} />
        )}
        {comments > 0 ? (
          <Text variant="bodyStrong" style={styles.count}>
            {comments}
          </Text>
        ) : null}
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
              {formatAgo(post.createdAt)}
            </Text>
          </View>
        </Pressable>
        {/* Modifier ou supprimer (ma publication), signaler (celle d'un autre) : derrière « ⋯ ». */}
        <Pressable
          onPress={() => setOptions((current) => ({ open: true, turn: current.turn + 1 }))}
          accessibilityRole="button"
          accessibilityLabel={mine ? fr.post.more : fr.post.reportLabel(name)}
          style={styles.more}>
          {[0, 1, 2].map((dot) => (
            <View key={dot} style={[styles.dot, { backgroundColor: colors.textMuted }]} />
          ))}
        </Pressable>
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
              scrollEnabled={post.media.length > 1}
              scrollEventThrottle={32}
              onScroll={(event) => {
                if (width <= 0) return;
                const next = Math.round(event.nativeEvent.contentOffset.x / width);
                if (next !== page) setPage(next);
              }}>
              {post.media.map((item, index) => (
                <DoubleTap key={item.id} onDoubleTap={likeByDoubleTap}>
                  <Image
                    source={urls.data?.[item.path] ? { uri: urls.data[item.path] } : null}
                    style={{ width, height: width / ratio }}
                    // Dans un carrousel, une photo d'une autre orientation que la première est montrée
                    // en entier plutôt que recadrée.
                    contentFit={Math.abs(mediaAspectRatio(item) - ratio) < 0.02 ? 'cover' : 'contain'}
                    transition={150}
                    cachePolicy="memory"
                    accessibilityLabel={fr.post.photo(index + 1, post.media.length)}
                  />
                </DoubleTap>
              ))}
            </ScrollView>
          )}
          {first.kind === 'image' ? heart : null}
        </View>
      ) : post.body ? (
        // Texte seul : un bloc teinté d'un bord à l'autre, en plus gros.
        <DoubleTap onDoubleTap={likeByDoubleTap}>
          <View style={[styles.textBlock, { backgroundColor: colors.surfaceSunken }]}>
            <Text variant="lead">{post.body}</Text>
            {heart}
          </View>
        </DoubleTap>
      ) : null}

      <View style={styles.footer}>
        {actions}
        {/* Carrousel : de petits points sous la photo, comme sur Instagram. */}
        {post.media.length > 1 && first?.kind === 'image' ? (
          <View
            pointerEvents="none"
            style={styles.pager}
            accessible
            accessibilityLabel={fr.post.photo(page + 1, post.media.length)}>
            {post.media.map((item, index) => (
              <View
                key={item.id}
                style={[
                  styles.pagerDot,
                  { backgroundColor: index === page ? colors.accent : colors.border },
                  index === page ? styles.pagerDotOn : null,
                ]}
              />
            ))}
          </View>
        ) : null}
      </View>

      {likers.data && likers.data.length > 0 ? (
        <LikedBy likers={likers.data} onPress={() => setLikersOpen(true)} />
      ) : null}
      {first && post.body ? <Text style={styles.caption}>{post.body}</Text> : null}
      {comments > 0 ? (
        <Pressable onPress={() => setCommentsOpen(true)} accessibilityRole="button" style={styles.seeAll}>
          <Text tone="muted">{fr.post.seeCommentsCount(comments)}</Text>
        </Pressable>
      ) : null}

      <CommentsSheet
        postId={post.id}
        postAuthorId={post.author.id}
        visible={commentsOpen}
        onClose={() => setCommentsOpen(false)}
      />

      <View style={styles.padded}>
        <ErrorText message={like.isError ? errorMessage(like.error) : null} />
      </View>

      {mine ? (
        <LikersSheet likers={likers.data ?? []} visible={likersOpen} onClose={() => setLikersOpen(false)} />
      ) : null}

      <PostOptionsSheet
        key={options.turn}
        post={post}
        mine={mine}
        visible={options.open}
        onClose={() => setOptions((current) => ({ ...current, open: false }))}
        onGone={onDeleted}
      />
    </View>
  );
}

/** « Aimé par Felipe, Philippe et d'autres », avec leurs petites photos. Toucher ouvre la liste. */
function LikedBy({ likers, onPress }: { likers: Liker[]; onPress: () => void }) {
  const { colors } = useTheme();
  const text = fr.post.likedBy(likers.map((liker) => liker.displayName || liker.username));
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${text}. ${fr.post.seeLikers}`}
      style={({ pressed }) => [styles.likedBy, { opacity: pressed ? 0.7 : 1 }]}>
      <View style={styles.faces}>
        {likers.slice(0, 3).map((liker, index) => (
          <View
            key={liker.id}
            style={[styles.face, { borderColor: colors.background, marginLeft: index === 0 ? 0 : -8 }]}>
            <LikerFace liker={liker} />
          </View>
        ))}
      </View>
      <Text variant="bodyStrong" numberOfLines={2} style={styles.likedByText}>
        {text}
      </Text>
    </Pressable>
  );
}

function LikerFace({ liker }: { liker: Liker }) {
  const avatar = useAvatarUrl(liker.avatarPath);
  return <Avatar uri={avatar.data} name={liker.displayName || liker.username} size={FACE} />;
}

const FACE = 22;

// Les icônes J'aime et Commenter : assez grandes pour le pouce, sans prendre toute la rangée.
const ACTION_ICON = 26;

/** La bulle de commentaire, fermée et sans point : personne n'a encore commenté. */
function EmptyBubbleIcon({ size, color }: { size: number; color: string }) {
  return (
    <Svg viewBox="0 0 64 64" fill="none" width={size} height={size}>
      <Path
        d="M51.3 25.6 A21 21 0 0 1 22.1 50 L11 55 L11.3 38.2 A21 21 0 0 1 51.3 25.6 Z"
        stroke={color}
        strokeWidth={5.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

// Deux touchers rapprochés au même endroit comptent comme un double toucher.
const DOUBLE_TAP_MS = 280;

/** Repère un double toucher sur ce qu'il entoure, sans gêner le défilement des photos. */
function DoubleTap({ onDoubleTap, children }: { onDoubleTap: () => void; children: ReactNode }) {
  const last = useRef(0);
  return (
    <Pressable
      onPress={() => {
        const now = Date.now();
        if (now - last.current < DOUBLE_TAP_MS) {
          last.current = 0;
          onDoubleTap();
        } else {
          last.current = now;
        }
      }}
      // Pour un lecteur d'écran, le bouton J'aime fait le travail : la photo reste une image.
      accessible={false}>
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // Pleine largeur, sans cadre : la photo va d'un bord à l'autre de l'écran.
  root: { paddingBottom: space[3] },
  likedBy: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    paddingHorizontal: space[4],
    paddingBottom: space[1],
  },
  faces: { flexDirection: 'row' },
  face: { borderWidth: 2, borderRadius: FACE },
  likedByText: { flex: 1, fontSize: 14, lineHeight: 19 },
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
  // Seulement J'aime et Commenter, en icônes, serrées à gauche.
  actions: { flexDirection: 'row', alignItems: 'center', paddingLeft: space[2] },
  action: { minWidth: 40, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  actionWithCount: { flexDirection: 'row', gap: 5, paddingRight: space[1] },
  count: { fontSize: 15, lineHeight: 18 },
  pager: {
    ...StyleSheet.absoluteFill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  pagerDot: { width: 6, height: 6, borderRadius: 3 },
  pagerDotOn: { width: 7, height: 7, borderRadius: 3.5 },
  caption: { paddingHorizontal: space[4] },
  seeAll: { paddingHorizontal: space[4], paddingTop: space[1], alignSelf: 'flex-start' },
  padded: { paddingHorizontal: space[4] },
  burst: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
});
