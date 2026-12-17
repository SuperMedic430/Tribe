import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSession } from '@/auth/SessionProvider';
import { CommenterIcon } from '@/brand/generated/icons';
import { Avatar } from '@/components/Avatar';
import { BackHeader } from '@/components/BackHeader';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { ErrorText } from '@/components/ErrorText';
import { LoadError } from '@/components/LoadError';
import { PostCard } from '@/components/PostCard';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import type { Comment } from '@/features/posts/api';
import { formatPostDate } from '@/features/posts/display';
import {
  useAddComment,
  useComments,
  useDeleteComment,
  usePost,
  useReportComment,
} from '@/features/posts/hooks';
import { canComment, MAX_COMMENT_LENGTH } from '@/features/posts/rules';
import { useAvatarUrl } from '@/features/profile/hooks';
import { fr } from '@/i18n/fr';
import { errorMessage } from '@/lib/errors';
import { space, touchTarget, useTheme } from '@/theme';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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
}: CommentRowProps) {
  // Deux touchers pour signaler : le premier demande confirmation.
  const [confirming, setConfirming] = useState(false);
  const avatar = useAvatarUrl(comment.author.avatarPath);
  const name = comment.author.displayName || comment.author.username;
  return (
    <View style={styles.comment}>
      <Pressable onPress={onOpenAuthor} accessibilityRole="button" accessibilityLabel={name}>
        <Avatar uri={avatar.data} name={name} size={36} />
      </Pressable>
      <View style={styles.commentBody}>
        <Text variant="bodyStrong">{name}</Text>
        <Text>{comment.body}</Text>
        <View style={styles.commentFooter}>
          <Text variant="caption" tone="muted">
            {formatPostDate(comment.createdAt)}
          </Text>
          {canDelete ? (
            <Pressable
              onPress={onDelete}
              disabled={deleting}
              accessibilityRole="button"
              accessibilityLabel={fr.comments.deleteLabel(name)}
              hitSlop={8}
              style={styles.commentDelete}>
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
              style={styles.commentDelete}>
              <Text variant="caption" tone={confirming ? 'accent' : 'muted'}>
                {confirming ? fr.comments.reportConfirm : fr.comments.report}
              </Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </View>
  );
}

export default function PostScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { session } = useSession();
  const me = session?.user.id;
  const params = useLocalSearchParams<{ id: string }>();
  // L'identifiant vient de l'adresse de l'écran : on ne l'envoie à la base que s'il a la bonne forme.
  const id = typeof params.id === 'string' && UUID.test(params.id) ? params.id : undefined;

  const post = usePost(id);
  const comments = useComments(id);
  const add = useAddComment(id ?? '');
  const remove = useDeleteComment(id ?? '');
  const report = useReportComment(id ?? '');
  const [draft, setDraft] = useState('');

  const frame = (children: ReactNode) => (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <BackHeader title={fr.post.title} onBack={() => router.back()} />
      {children}
    </KeyboardAvoidingView>
  );
  const gone = <EmptyState icon={CommenterIcon} title={fr.post.goneTitle} body={fr.post.goneBody} />;

  if (id === undefined) return frame(gone);
  if (post.isPending) return frame(null);
  if (post.isError)
    return frame(<LoadError message={fr.post.loadError} onRetry={() => void post.refetch()} />);
  if (!post.data) return frame(gone);

  const mine = post.data.author.id === me;
  const openAuthor = (authorId: string) =>
    authorId === me
      ? router.navigate('/profil')
      : router.push({ pathname: '/personne/[id]', params: { id: authorId } });
  const send = () => {
    if (!canComment(draft)) return;
    add.mutate(draft, { onSuccess: () => setDraft('') });
  };

  return frame(
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + space[8] }]}>
      {/* La publication va d'un bord à l'autre, comme dans le fil. */}
      <View style={styles.bleed}>
        <PostCard post={post.data} standalone onDeleted={() => router.back()} />
      </View>

      <Text variant="heading" accessibilityRole="header">
        {fr.comments.title}
      </Text>
      {comments.isError ? (
        <ErrorText message={fr.comments.loadError} />
      ) : comments.data?.length === 0 ? (
        <Text tone="muted">{fr.comments.empty}</Text>
      ) : (
        comments.data?.map((comment) => (
          <CommentRow
            key={comment.id}
            comment={comment}
            canDelete={mine || comment.author.id === me}
            deleting={remove.isPending}
            onDelete={() => remove.mutate(comment.id)}
            canReport={comment.author.id !== me}
            reporting={report.isPending}
            onReport={() => report.mutate(comment.id)}
            onOpenAuthor={() => openAuthor(comment.author.id)}
          />
        ))
      )}
      <ErrorText message={remove.isError ? errorMessage(remove.error) : null} />
      <ErrorText message={report.isError ? errorMessage(report.error) : null} />

      <TextField
        label={fr.comments.label}
        placeholder={fr.comments.placeholder}
        value={draft}
        onChangeText={setDraft}
        multiline
        maxLength={MAX_COMMENT_LENGTH}
        editable={!add.isPending}
        error={add.isError ? errorMessage(add.error) : null}
      />
      <Button label={fr.comments.send} loading={add.isPending} disabled={!canComment(draft)} onPress={send} />
    </ScrollView>,
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: space[4], paddingTop: space[3], gap: space[4] },
  bleed: { marginHorizontal: -space[4] },
  comment: { flexDirection: 'row', gap: space[3] },
  commentBody: { flex: 1, gap: 2 },
  commentFooter: { flexDirection: 'row', alignItems: 'center', gap: space[4] },
  commentDelete: { minHeight: touchTarget, justifyContent: 'center' },
});
