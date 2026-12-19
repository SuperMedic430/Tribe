import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  Keyboard,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  useWindowDimensions,
  View,
  type FlatList as RNFlatList,
} from 'react-native';
import {
  FlatList,
  GestureDetector,
  GestureHandlerRootView,
  usePanGesture,
  type PanGesture,
} from 'react-native-gesture-handler';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSession } from '@/auth/SessionProvider';
import type { Comment } from '@/features/posts/api';
import { formatShortAgo } from '@/features/posts/display';
import {
  useAddComment,
  useComments,
  useDeleteComment,
  useReportComment,
  useToggleCommentLike,
} from '@/features/posts/hooks';
import { canComment, MAX_COMMENT_LENGTH } from '@/features/posts/rules';
import { useAvatarUrl, useMyProfile } from '@/features/profile/hooks';
import { JaimeIcon, JaimePleinIcon } from '@/brand/generated/icons';
import { fr } from '@/i18n/fr';
import { errorMessage } from '@/lib/errors';
import { fonts, fontSize, radius, space, touchTarget, useTheme } from '@/theme';

import { Avatar } from './Avatar';
import { ErrorText } from './ErrorText';
import { Text } from './Text';

type CommentsSheetProps = {
  postId: string;
  /** L'auteur de la publication peut retirer tous les commentaires dessous. */
  postAuthorId: string;
  visible: boolean;
  onClose: () => void;
};

// Le panneau couvre le bas de l'écran ; la publication reste visible au-dessus.
const SHEET_SHARE = 0.64;
// Toujours laisser un peu de la publication visible, même clavier ouvert.
const MIN_TOP_GAP = 72;
const OPEN_MS = 280;
const CLOSE_MS = 220;
// Glisser le panneau de plus de cette distance vers le bas (ou d'un geste vif) le ferme.
const DISMISS_DISTANCE = 110;
const COMMENT_LIKE_ICON = 16;
// Points par seconde.
const DISMISS_VELOCITY = 900;

/**
 * Les commentaires d'une publication, dans un panneau qui monte du bas de l'écran, comme sur
 * Instagram : la publication reste visible au-dessus. On le ferme en touchant au-dessus, en le
 * glissant vers le bas, ou avec le geste retour.
 */
export function CommentsSheet({ postId, postAuthorId, visible, onClose }: CommentsSheetProps) {
  const { colors, scheme } = useTheme();
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const keyboard = useKeyboardHeight();

  const base = Math.round(window.height * SHEET_SHARE);
  const height = Math.max(
    220,
    Math.min(base + (keyboard > 0 ? insets.bottom : 0), window.height - keyboard - insets.top - MIN_TOP_GAP),
  );

  // 0 : fermé (sous l'écran) ; 1 : ouvert. drag : le doigt qui tire le panneau vers le bas.
  const progress = useSharedValue(0);
  const drag = useSharedValue(0);
  // La liste est-elle tout en haut ? Alors tirer vers le bas ferme le panneau au lieu de défiler.
  const listAtTop = useSharedValue(true);
  const [shown, setShown] = useState(visible);
  if (visible && !shown) setShown(true);

  useEffect(() => {
    if (visible) {
      drag.set(0);
      listAtTop.set(true);
      progress.value = reduceMotion
        ? 1
        : withTiming(1, { duration: OPEN_MS, easing: Easing.out(Easing.cubic) });
      return;
    }
    Keyboard.dismiss();
    if (reduceMotion) {
      progress.set(0);
      return;
    }
    progress.value = withTiming(0, { duration: CLOSE_MS, easing: Easing.in(Easing.quad) }, (finished) => {
      if (finished) runOnJS(setShown)(false);
    });
  }, [visible, reduceMotion, progress, drag, listAtTop]);

  // Le point du geste où la liste était tout en haut : le panneau suit le doigt à partir de là.
  // -1 : pas encore (la liste défile d'abord jusqu'en haut).
  const pullFrom = useSharedValue(-1);

  // Le geste est reconnu par iOS lui-même (react-native-gesture-handler), en même temps que le
  // défilement de la liste : on peut tirer le panneau de n'importe où, même par-dessus les
  // commentaires, dès que la liste est tout en haut.
  const pan = usePanGesture({
    activeOffsetY: 8,
    failOffsetX: [-24, 24],
    onActivate: () => {
      'worklet';
      pullFrom.set(listAtTop.get() ? 0 : -1);
    },
    onUpdate: (event) => {
      'worklet';
      if (pullFrom.get() < 0) {
        if (!listAtTop.get()) return;
        pullFrom.set(event.translationY);
      }
      drag.set(Math.max(0, event.translationY - pullFrom.get()));
    },
    onDeactivate: (event) => {
      'worklet';
      const pulled = drag.get();
      if (pulled > DISMISS_DISTANCE || (pulled > 12 && event.velocityY > DISMISS_VELOCITY)) {
        runOnJS(onClose)();
      } else {
        drag.set(withSpring(0, { damping: 20, stiffness: 220 }));
      }
      pullFrom.set(-1);
    },
  });

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - progress.value) * (height + 40) + drag.value }],
  }));
  const backdropStyle = useAnimatedStyle(() => ({
    opacity: progress.value * Math.max(0, 1 - drag.value / (height * 1.2)),
  }));

  return (
    <Modal
      visible={visible || (shown && !reduceMotion)}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onClose}>
      <GestureHandlerRootView style={styles.fill}>
        {/* Un voile léger : la publication reste lisible derrière. */}
        <Animated.View
          pointerEvents="none"
          style={[
            styles.fill,
            { backgroundColor: scheme === 'dark' ? 'rgba(0, 0, 0, 0.45)' : 'rgba(31, 26, 23, 0.28)' },
            backdropStyle,
          ]}
        />
        <Pressable
          style={styles.fill}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={fr.comments.close}
        />
        <GestureDetector gesture={pan}>
          <Animated.View
            accessibilityViewIsModal
            style={[
              styles.sheet,
              {
                height,
                bottom: keyboard,
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
              sheetStyle,
            ]}>
            <View style={styles.grab}>
              <View style={[styles.handle, { backgroundColor: colors.border }]} />
              <Text variant="heading" align="center" accessibilityRole="header">
                {fr.comments.title}
              </Text>
            </View>
            <View style={[styles.rule, { backgroundColor: colors.border }]} />
            {shown ? (
              <SheetBody
                postId={postId}
                postAuthorId={postAuthorId}
                bottomInset={keyboard > 0 ? 0 : insets.bottom}
                onLeave={onClose}
                onAtTop={(atTop) => listAtTop.set(atTop)}
                sheetPan={pan}
              />
            ) : null}
          </Animated.View>
        </GestureDetector>
      </GestureHandlerRootView>
    </Modal>
  );
}

/** La liste et le champ d'écriture. Monté seulement quand le panneau est ouvert. */
function SheetBody({
  postId,
  postAuthorId,
  bottomInset,
  onLeave,
  onAtTop,
  sheetPan,
}: {
  postId: string;
  postAuthorId: string;
  bottomInset: number;
  onLeave: () => void;
  onAtTop: (atTop: boolean) => void;
  /** Le geste qui tire le panneau : la liste défile en même temps que lui. */
  sheetPan: PanGesture;
}) {
  const router = useRouter();
  const { colors } = useTheme();
  const { session } = useSession();
  const me = session?.user.id;
  const profile = useMyProfile();
  const myAvatar = useAvatarUrl(profile.data?.avatar_path);
  const myName = profile.data?.display_name || profile.data?.username || '';

  const comments = useComments(postId);
  const add = useAddComment(postId);
  const remove = useDeleteComment(postId);
  const report = useReportComment(postId);
  const like = useToggleCommentLike(postId);
  const [draft, setDraft] = useState('');
  const list = useRef<RNFlatList<Comment>>(null);
  const mine = postAuthorId === me;

  const openAuthor = (authorId: string) => {
    onLeave();
    if (authorId === me) router.navigate('/profil');
    else router.push({ pathname: '/personne/[id]', params: { id: authorId } });
  };
  const send = () => {
    if (!canComment(draft) || add.isPending) return;
    add.mutate(draft, {
      onSuccess: () => {
        setDraft('');
        // Le nouveau commentaire arrive en bas de la liste.
        setTimeout(() => list.current?.scrollToEnd({ animated: true }), 250);
      },
    });
  };
  const ready = canComment(draft) && !add.isPending;
  const error = add.isError
    ? errorMessage(add.error)
    : remove.isError
      ? errorMessage(remove.error)
      : report.isError
        ? errorMessage(report.error)
        : null;

  return (
    <View style={styles.body}>
      <FlatList
        ref={list}
        simultaneousWith={sheetPan}
        style={styles.list}
        data={comments.data ?? []}
        keyExtractor={(comment) => comment.id}
        keyboardShouldPersistTaps="handled"
        // Tout en haut, la liste ne rebondit pas : c'est le panneau qui suit le doigt vers le bas.
        bounces={false}
        overScrollMode="never"
        scrollEventThrottle={32}
        onScroll={(event) => onAtTop(event.nativeEvent.contentOffset.y <= 1)}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          comments.isPending ? undefined : (
            <View style={styles.empty}>
              {comments.isError ? (
                <ErrorText message={fr.comments.loadError} />
              ) : (
                <>
                  <Text variant="heading" align="center">
                    {fr.comments.emptyTitle}
                  </Text>
                  <Text tone="muted" align="center">
                    {fr.comments.emptyBody}
                  </Text>
                </>
              )}
            </View>
          )
        }
        renderItem={({ item }) => (
          <CommentRow
            comment={item}
            canDelete={mine || item.author.id === me}
            deleting={remove.isPending}
            onDelete={() => remove.mutate(item.id)}
            canReport={item.author.id !== me}
            reporting={report.isPending}
            onReport={() => report.mutate(item.id)}
            onOpenAuthor={() => openAuthor(item.author.id)}
            onToggleLike={() => like.mutate({ commentId: item.id, liked: !item.likedByMe })}
          />
        )}
      />
      {error ? (
        <View style={styles.error}>
          <ErrorText message={error} />
        </View>
      ) : null}
      <View
        style={[
          styles.composer,
          {
            borderTopColor: colors.border,
            backgroundColor: colors.surface,
            paddingBottom: space[2] + bottomInset,
          },
        ]}>
        <Avatar uri={myAvatar.data} name={myName} size={32} />
        <View style={[styles.inputBox, { backgroundColor: colors.surfaceSunken }]}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder={fr.comments.placeholder}
            placeholderTextColor={colors.textMuted}
            selectionColor={colors.accent}
            accessibilityLabel={fr.comments.label}
            multiline
            maxLength={MAX_COMMENT_LENGTH}
            editable={!add.isPending}
            style={[styles.input, webNoOutline, { color: colors.text }]}
          />
        </View>
        <Pressable
          onPress={send}
          disabled={!ready}
          accessibilityRole="button"
          accessibilityLabel={fr.comments.send}
          accessibilityState={{ disabled: !ready, busy: add.isPending }}
          hitSlop={6}
          style={styles.sendButton}>
          <Text variant="bodyStrong" style={{ color: colors.accent, opacity: ready ? 1 : 0.4 }}>
            {add.isPending ? fr.comments.sending : fr.comments.send}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

type CommentRowProps = {
  comment: Comment;
  /** On peut retirer son propre commentaire, et tout commentaire sous sa propre publication. */
  canDelete: boolean;
  deleting: boolean;
  onDelete: () => void;
  /** On peut signaler le commentaire de quelqu'un d'autre. */
  canReport: boolean;
  reporting: boolean;
  onReport: () => void;
  onOpenAuthor: () => void;
  onToggleLike: () => void;
};

function CommentRow({
  comment,
  canDelete,
  deleting,
  onDelete,
  canReport,
  reporting,
  onReport,
  onOpenAuthor,
  onToggleLike,
}: CommentRowProps) {
  const { colors } = useTheme();
  // Deux touchers pour signaler : le premier demande confirmation.
  const [confirming, setConfirming] = useState(false);
  const avatar = useAvatarUrl(comment.author.avatarPath);
  const name = comment.author.displayName || comment.author.username;
  return (
    <View style={styles.comment}>
      <Pressable onPress={onOpenAuthor} accessibilityRole="button" accessibilityLabel={name}>
        <Avatar uri={avatar.data} name={name} size={34} />
      </Pressable>
      <View style={styles.commentBody}>
        <Text>
          <Text variant="bodyStrong">{name}</Text>
          {'  '}
          <Text variant="caption" tone="muted">
            {formatShortAgo(comment.createdAt)}
          </Text>
        </Text>
        <Text>{comment.body}</Text>
        {comment.likedBy.length > 0 ? (
          <Text variant="caption" tone="muted">
            {fr.comments.likedBy(comment.likedBy)}
          </Text>
        ) : null}
        {canDelete || canReport ? (
          <View style={styles.commentFooter}>
            {canDelete ? (
              <Pressable
                onPress={onDelete}
                disabled={deleting}
                accessibilityRole="button"
                accessibilityLabel={fr.comments.deleteLabel(name)}
                hitSlop={8}
                style={styles.commentAction}>
                <Text variant="caption" tone="muted">
                  {fr.comments.delete}
                </Text>
              </Pressable>
            ) : null}
            {canReport ? (
              <Pressable
                onPress={() => (confirming ? onReport() : setConfirming(true))}
                disabled={reporting}
                accessibilityRole="button"
                accessibilityLabel={confirming ? fr.comments.reportConfirm : fr.comments.reportLabel(name)}
                hitSlop={8}
                style={styles.commentAction}>
                <Text variant="caption" tone={confirming ? 'accent' : 'muted'}>
                  {confirming ? fr.comments.reportConfirm : fr.comments.report}
                </Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}
      </View>
      {/* Le cœur à droite, comme sur Instagram : sans compteur. */}
      <Pressable
        onPress={onToggleLike}
        accessibilityRole="button"
        accessibilityLabel={comment.likedByMe ? fr.comments.unlike(name) : fr.comments.like(name)}
        accessibilityState={{ selected: comment.likedByMe }}
        hitSlop={{ top: 6, bottom: 6, left: 8, right: 8 }}
        style={styles.commentLike}>
        {comment.likedByMe ? (
          <JaimePleinIcon size={COMMENT_LIKE_ICON} color={colors.accent} />
        ) : (
          <JaimeIcon size={COMMENT_LIKE_ICON} color={colors.textMuted} />
        )}
      </Pressable>
    </View>
  );
}

/** La hauteur du clavier quand il est ouvert, 0 sinon. */
function useKeyboardHeight() {
  const [height, setHeight] = useState(0);
  useEffect(() => {
    const show = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hide = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const a = Keyboard.addListener(show, (event) => setHeight(event.endCoordinates.height));
    const b = Keyboard.addListener(hide, () => setHeight(0));
    return () => {
      a.remove();
      b.remove();
    };
  }, []);
  return height;
}

// Sur le web (aperçu), pas de cadre de focus du navigateur : la pastille suffit.
const webNoOutline = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null;

const styles = StyleSheet.create({
  fill: { ...StyleSheet.absoluteFill },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: 0,
    overflow: 'hidden',
  },
  grab: { paddingTop: space[2], paddingBottom: space[3], gap: space[2] },
  handle: { alignSelf: 'center', width: 40, height: 5, borderRadius: 2.5 },
  rule: { height: StyleSheet.hairlineWidth },
  body: { flex: 1 },
  list: { flex: 1, overflow: 'hidden' },
  listContent: { flexGrow: 1, paddingVertical: space[3], gap: space[4] },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space[2], padding: space[4] },
  error: { paddingHorizontal: space[4] },
  // La marge est portée par chaque rangée : la photo de profil ne touche jamais le bord du panneau.
  comment: { flexDirection: 'row', gap: space[3], paddingHorizontal: space[4] },
  commentBody: { flex: 1, gap: 2 },
  commentFooter: { flexDirection: 'row', alignItems: 'center', gap: space[4] },
  commentAction: { minHeight: 32, justifyContent: 'center' },
  commentLike: {
    width: 32,
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 4,
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    paddingHorizontal: space[3],
    paddingTop: space[2],
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  inputBox: {
    flex: 1,
    minHeight: 40,
    maxHeight: 120,
    borderRadius: radius.pill,
    paddingHorizontal: space[4],
    justifyContent: 'center',
  },
  input: {
    fontFamily: fonts.body,
    fontSize: fontSize.md,
    paddingVertical: Platform.OS === 'ios' ? 10 : 6,
  },
  sendButton: {
    minHeight: touchTarget,
    minWidth: touchTarget,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
