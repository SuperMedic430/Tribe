import { useLocalSearchParams, useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CommenterIcon } from '@/brand/generated/icons';
import { BackHeader } from '@/components/BackHeader';
import { EmptyState } from '@/components/EmptyState';
import { LoadError } from '@/components/LoadError';
import { PostCard } from '@/components/PostCard';
import { usePost } from '@/features/posts/hooks';
import { fr } from '@/i18n/fr';
import { space, useTheme } from '@/theme';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Une publication seule (depuis une notification). Ses commentaires s'ouvrent dans le panneau du
 * bas, comme dans le fil ; ils s'ouvrent d'eux-mêmes quand on arrive d'une notification de commentaire.
 */
export default function PostScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ id: string; commentaires?: string }>();
  // L'identifiant vient de l'adresse de l'écran : on ne l'envoie à la base que s'il a la bonne forme.
  const id = typeof params.id === 'string' && UUID.test(params.id) ? params.id : undefined;
  const openComments = params.commentaires === '1';
  const post = usePost(id);

  const frame = (children: ReactNode) => (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <BackHeader title={fr.post.title} onBack={() => router.back()} />
      {children}
    </View>
  );
  const gone = <EmptyState icon={CommenterIcon} title={fr.post.goneTitle} body={fr.post.goneBody} />;

  if (id === undefined) return frame(gone);
  if (post.isPending) return frame(null);
  if (post.isError)
    return frame(<LoadError message={fr.post.loadError} onRetry={() => void post.refetch()} />);
  if (!post.data) return frame(gone);

  return frame(
    <ScrollView contentContainerStyle={{ paddingTop: space[2], paddingBottom: insets.bottom + space[8] }}>
      {/* La publication va d'un bord à l'autre, comme dans le fil. */}
      <PostCard post={post.data} commentsOpenAtStart={openComments} onDeleted={() => router.back()} />
    </ScrollView>,
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
