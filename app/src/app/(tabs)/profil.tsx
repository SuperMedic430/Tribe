import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { MoiIcon, ReglagesIcon } from '@/brand/generated/icons';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { PostList } from '@/components/PostList';
import { Text } from '@/components/Text';
import { usePostsBy } from '@/features/posts/hooks';
import { useAvatarUrl, useMyProfile } from '@/features/profile/hooks';
import { useIncomingRequests, useMaxLinks, useMyTribe } from '@/features/tribe/hooks';
import { fr } from '@/i18n/fr';
import { iconSize, space, touchTarget, useTheme } from '@/theme';

export default function ProfileScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { data: profile } = useMyProfile();
  const avatar = useAvatarUrl(profile?.avatar_path);
  const posts = usePostsBy(profile?.id);
  const members = useMyTribe();
  const requests = useIncomingRequests();
  const max = useMaxLinks();
  const count = members.data?.length ?? 0;
  const pending = requests.data?.length ?? 0;

  if (!profile) return <View style={[styles.root, { backgroundColor: colors.background }]} />;

  const header = (
    <View style={styles.header}>
      <View style={styles.bar}>
        <View style={styles.barSide} />
        <Text variant="display" align="center" accessibilityRole="header" style={styles.barTitle}>
          {fr.profile.title}
        </Text>
        <Pressable
          onPress={() => router.push('/reglages')}
          accessibilityRole="button"
          accessibilityLabel={fr.profile.settings}
          hitSlop={8}
          style={styles.barSide}>
          <ReglagesIcon size={iconSize.lg} color={colors.text} />
        </Pressable>
      </View>

      <View style={styles.identity}>
        <Avatar uri={avatar.data} name={profile.display_name || profile.username} />
        <View style={styles.names}>
          <Text variant="title">{profile.display_name}</Text>
          <Text tone="muted">@{profile.username}</Text>
        </View>
      </View>
      {profile.bio ? <Text style={styles.bio}>{profile.bio}</Text> : null}
      <Button
        label={pending > 0 ? fr.tribe.openWithRequests(count, max, pending) : fr.tribe.open(count, max)}
        variant={pending > 0 ? 'accent' : 'primary'}
        onPress={() => router.push('/ma-tribu')}
        style={styles.first}
      />
      <Button
        label={fr.profile.edit}
        variant="secondary"
        onPress={() => router.push('/modifier-profil')}
        style={styles.second}
      />
    </View>
  );

  return (
    <PostList
      query={posts}
      header={header}
      errorMessage={fr.post.loadError}
      onRefresh={() => {
        void members.refetch();
        void requests.refetch();
      }}
      empty={
        <View style={styles.empty}>
          <EmptyState icon={MoiIcon} title={fr.profile.emptyTitle} body={fr.profile.emptyBody} />
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: space[1], paddingBottom: space[6] },
  bar: { flexDirection: 'row', alignItems: 'center', paddingBottom: space[4] },
  barSide: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  barTitle: { flex: 1 },
  identity: { flexDirection: 'row', alignItems: 'center', gap: space[4] },
  names: { flex: 1, gap: 2 },
  bio: { marginTop: space[4] },
  first: { marginTop: space[5] },
  second: { marginTop: space[3] },
  empty: { flex: 1, minHeight: 320 },
});
