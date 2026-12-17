import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { MoiIcon } from '@/brand/generated/icons';
import { BackHeader } from '@/components/BackHeader';
import { EmptyState } from '@/components/EmptyState';
import { PostList } from '@/components/PostList';
import { usePostsBy } from '@/features/posts/hooks';
import { fr } from '@/i18n/fr';
import { useTheme } from '@/theme';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Les publications d'une personne, à faire défiler, à partir de celle qu'on a touchée dans la grille. */
export default function AuthorPostsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const params = useLocalSearchParams<{ auteur: string; depuis?: string }>();
  const author = UUID.test(params.auteur ?? '') ? params.auteur : undefined;
  const startAt = UUID.test(params.depuis ?? '') ? params.depuis : undefined;
  const posts = usePostsBy(author);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <PostList
        query={posts}
        startAtId={startAt}
        errorMessage={fr.post.loadError}
        header={
          <View style={styles.header}>
            <BackHeader title={fr.post.listTitle} onBack={() => router.back()} />
          </View>
        }
        empty={
          <View style={styles.empty}>
            <EmptyState icon={MoiIcon} title={fr.post.goneTitle} body={fr.post.goneBody} />
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { marginHorizontal: 4, paddingBottom: 12 },
  empty: { flex: 1, minHeight: 320, paddingHorizontal: 16 },
});
