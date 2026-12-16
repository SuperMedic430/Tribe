import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { MoiIcon, ReglagesIcon } from '@/brand/generated/icons';
import { Avatar } from '@/components/Avatar';
import { EmptyState } from '@/components/EmptyState';
import { PostGrid } from '@/components/PostGrid';
import { Text } from '@/components/Text';
import { usePostCount, usePostsBy } from '@/features/posts/hooks';
import { useAvatarUrl, useMyProfile } from '@/features/profile/hooks';
import { useIncomingRequests, useMaxLinks, useMyTribe } from '@/features/tribe/hooks';
import { fr } from '@/i18n/fr';
import { useTopRightClearance } from '@/lib/status-corner';
import { iconSize, space, touchTarget, useTheme } from '@/theme';

const AVATAR = 52;

export default function ProfileScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const clearance = useTopRightClearance();
  const { data: profile } = useMyProfile();
  const avatar = useAvatarUrl(profile?.avatar_path);
  const posts = usePostsBy(profile?.id);
  const postCount = usePostCount(profile?.id);
  const members = useMyTribe();
  const requests = useIncomingRequests();
  const max = useMaxLinks();
  const count = members.data?.length ?? 0;
  const pending = requests.data?.length ?? 0;
  const published = postCount.data ?? 0;

  if (!profile) return <View style={[styles.root, { backgroundColor: colors.background }]} />;

  const name = profile.display_name || profile.username;

  // Tout le profil tient sur une ligne : qui je suis, mes publications, ma tribu, les réglages.
  const header = (
    <View style={styles.header}>
      <View style={[styles.line, { paddingRight: clearance }]}>
        <Pressable
          onPress={() => router.push('/modifier-profil')}
          accessibilityRole="button"
          accessibilityLabel={fr.profile.edit}
          style={styles.identity}>
          <Avatar uri={avatar.data} name={name} size={AVATAR} />
          <View style={styles.names}>
            <Text variant="bodyStrong" numberOfLines={2} accessibilityRole="header">
              {name}
            </Text>
            <Text variant="caption" tone="muted" numberOfLines={1}>
              @{profile.username}
            </Text>
          </View>
        </Pressable>

        <View style={styles.stat} accessible accessibilityLabel={fr.profile.postsLabel(published)}>
          <Text variant="heading">{published}</Text>
          <Text variant="label" tone="muted">
            {fr.profile.posts(published)}
          </Text>
        </View>

        <Pressable
          onPress={() => router.push('/ma-tribu')}
          accessibilityRole="button"
          accessibilityLabel={
            pending > 0
              ? `${fr.profile.tribeLabel(count, max)}. ${fr.profile.tribeRequests(pending)}`
              : fr.profile.tribeLabel(count, max)
          }
          hitSlop={8}
          style={styles.stat}>
          <View>
            <Text variant="heading" tone={pending > 0 ? 'accent' : 'default'}>
              {count}
            </Text>
            {pending > 0 ? <View style={[styles.dot, { backgroundColor: colors.accent }]} /> : null}
          </View>
          <Text variant="label" tone="muted">
            {fr.profile.tribe}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => router.push('/reglages')}
          accessibilityRole="button"
          accessibilityLabel={fr.profile.settings}
          hitSlop={8}
          style={styles.settings}>
          <ReglagesIcon size={iconSize.lg} color={colors.text} />
        </Pressable>
      </View>
      {profile.bio ? (
        <Text variant="caption" numberOfLines={2} style={styles.bio}>
          {profile.bio}
        </Text>
      ) : null}
    </View>
  );

  return (
    <PostGrid
      query={posts}
      header={header}
      errorMessage={fr.post.loadError}
      onOpen={(post) =>
        router.push({ pathname: '/publications/[auteur]', params: { auteur: profile.id, depuis: post.id } })
      }
      onRefresh={() => {
        void members.refetch();
        void requests.refetch();
        void postCount.refetch();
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
  header: { paddingHorizontal: space[1], paddingBottom: space[4] },
  line: { flexDirection: 'row', alignItems: 'center', gap: space[3], minHeight: AVATAR },
  identity: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space[3] },
  names: { flex: 1 },
  stat: { alignItems: 'center', minHeight: touchTarget, justifyContent: 'center' },
  dot: { position: 'absolute', top: 0, right: -8, width: 8, height: 8, borderRadius: 4 },
  settings: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  bio: { marginTop: space[3] },
  empty: { flex: 1, minHeight: 320 },
});
