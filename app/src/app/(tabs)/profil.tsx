import { useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, View } from 'react-native';

import { InviterIcon, MoiIcon, PhotoIcon, ReglagesIcon, TribuIcon, VideoIcon } from '@/brand/generated/icons';
import { tokens } from '@/brand/generated/tokens';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import {
  CercleIcon,
  FireButton,
  FireHead,
  GrilleIcon,
  ParagrapheIcon,
  type FireFilter,
} from '@/components/FireHead';
import { PersonRow } from '@/components/PersonRow';
import { SettingsSheet } from '@/components/SettingsSheet';
import { GRID_SIDE, PostGrid } from '@/components/PostGrid';
import { Text } from '@/components/Text';
import { usePostKinds, usePostsBy } from '@/features/posts/hooks';
import type { PostFilter } from '@/features/posts/kinds';
import { useAvatarUrl, useMyProfile } from '@/features/profile/hooks';
import { useIncomingRequests, useMaxLinks, useMyTribe } from '@/features/tribe/hooks';
import { fr } from '@/i18n/fr';
import { fonts, radius, space, touchTarget, useTheme } from '@/theme';

type Tab = 'tribe' | PostFilter;

export default function ProfileScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { data: profile } = useMyProfile();
  const avatar = useAvatarUrl(profile?.avatar_path);
  const posts = usePostsBy(profile?.id);
  const kinds = usePostKinds(profile?.id);
  const members = useMyTribe();
  const requests = useIncomingRequests();
  const max = useMaxLinks();
  const [tab, setTab] = useState<Tab>('all');
  // Le panneau des réglages. Le numéro change à chaque ouverture : il repart toujours du menu.
  const [settings, setSettings] = useState({ open: false, turn: 0 });

  if (!profile) return <View style={[styles.root, { backgroundColor: colors.background }]} />;

  const name = profile.display_name || profile.username;
  const count = members.data?.length ?? 0;
  const pending = requests.data?.length ?? 0;
  const counts = kinds.data ?? { all: 0, photo: 0, video: 0, text: 0 };

  // JC (20 déc.) : des icônes claires plutôt que des mots, pour garder la bannière légère.
  const filters: FireFilter<Tab>[] = [
    {
      key: 'tribe',
      icon: CercleIcon,
      count,
      label: fr.profile.filterLabel.tribe(count, pending),
      dot: pending > 0,
      apart: true,
    },
    { key: 'all', icon: GrilleIcon, count: counts.all, label: fr.profile.filterLabel.all(counts.all) },
    { key: 'photo', icon: PhotoIcon, count: counts.photo, label: fr.profile.filterLabel.photo(counts.photo) },
    { key: 'video', icon: VideoIcon, count: counts.video, label: fr.profile.filterLabel.video(counts.video) },
    {
      key: 'text',
      icon: ParagrapheIcon,
      count: counts.text,
      label: fr.profile.filterLabel.text(counts.text),
    },
  ];

  const header = (
    <View>
      <SettingsSheet
        key={settings.turn}
        visible={settings.open}
        onClose={() => setSettings((current) => ({ ...current, open: false }))}
      />
      <FireHead
        name={name}
        username={profile.username}
        bio={profile.bio}
        avatarUri={avatar.data}
        members={count}
        membersLabel={fr.profile.circleLabel(count, max)}
        onEditAvatar={() => router.push('/modifier-profil')}
        editLabel={fr.profile.edit}
        right={
          <FireButton
            label={fr.profile.settings}
            onPress={() => setSettings((turn) => ({ open: true, turn: turn.turn + 1 }))}>
            <ReglagesIcon size={22} color={tokens.color.dark.text} />
          </FireButton>
        }
        filters={filters}
        active={tab}
        onFilter={setTab}
      />
    </View>
  );

  const refreshAll = () => {
    void members.refetch();
    void requests.refetch();
    void kinds.refetch();
  };

  if (tab === 'tribe') {
    const share = Math.min(1, count / max);
    return (
      <FlatList
        data={members.data ?? []}
        keyExtractor={(member) => member.id}
        style={{ backgroundColor: colors.background }}
        contentContainerStyle={styles.tribeContent}
        ListHeaderComponent={
          <View>
            {header}
            <View style={styles.tribeTop}>
              <View style={styles.gaugeRow}>
                <View style={[styles.gauge, { backgroundColor: colors.surfaceSunken }]}>
                  <View
                    style={[styles.gaugeFill, { width: `${share * 100}%`, backgroundColor: colors.accent }]}
                  />
                </View>
                <Text variant="caption">{fr.tribe.count(count, max)}</Text>
                {/* JC (20 déc.) : « Gérer ma tribu » prenait toute la largeur. Une petite pastille à côté. */}
                <Pressable
                  onPress={() => router.push('/ma-tribu')}
                  accessibilityRole="button"
                  accessibilityLabel={fr.profile.seeAllTribe}
                  hitSlop={8}
                  style={({ pressed }) => [
                    styles.manage,
                    { borderColor: colors.border, opacity: pressed ? 0.7 : 1 },
                  ]}>
                  <Text variant="caption" style={styles.manageLabel}>
                    {fr.profile.manageTribe}
                  </Text>
                </Pressable>
              </View>
              {pending > 0 ? (
                <Pressable
                  onPress={() => router.push('/ma-tribu')}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.requests,
                    { backgroundColor: colors.accent, opacity: pressed ? 0.85 : 1 },
                  ]}>
                  <InviterIcon size={22} color={colors.onAccent} />
                  <Text variant="bodyStrong" tone="onAccent" style={styles.flex}>
                    {fr.profile.requestsWaiting(pending)}
                  </Text>
                  <Text variant="caption" tone="onAccent">
                    {fr.profile.see}
                  </Text>
                </Pressable>
              ) : null}
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <View style={[styles.member, { borderBottomColor: colors.border }]}>
            <PersonRow
              person={item}
              onPress={() => router.push({ pathname: '/personne/[id]', params: { id: item.id } })}
            />
          </View>
        )}
        ListEmptyComponent={
          members.isPending ? undefined : (
            <View style={styles.empty}>
              <EmptyState icon={TribuIcon} title={fr.tribe.emptyTitle} body={fr.tribe.emptyBody} />
              <Button label={fr.invite.open} onPress={() => router.push('/inviter')} />
            </View>
          )
        }
        refreshControl={
          <RefreshControl refreshing={members.isRefetching} onRefresh={refreshAll} tintColor={colors.text} />
        }
      />
    );
  }

  return (
    <PostGrid
      query={posts}
      header={header}
      headerUnderStatusBar
      filter={tab}
      errorMessage={fr.post.loadError}
      onOpen={(post) =>
        router.push({ pathname: '/publications/[auteur]', params: { auteur: profile.id, depuis: post.id } })
      }
      onRefresh={refreshAll}
      empty={
        tab === 'all' ? (
          <View style={styles.empty}>
            <EmptyState icon={MoiIcon} title={fr.profile.emptyTitle} body={fr.profile.emptyBody} />
          </View>
        ) : (
          <Text tone="muted" align="center" style={styles.none}>
            {fr.profile.filterEmpty[tab]}
          </Text>
        )
      }
    />
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  manage: {
    height: 30,
    paddingHorizontal: space[3],
    borderRadius: radius.pill,
    borderWidth: 1.5,
    justifyContent: 'center',
  },
  manageLabel: { fontFamily: fonts.bodySemibold },
  tribeContent: { flexGrow: 1, paddingHorizontal: GRID_SIDE, paddingBottom: space[8] },
  tribeTop: { gap: space[3], paddingHorizontal: space[2], paddingBottom: space[2] },
  gaugeRow: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  gauge: { flex: 1, height: 8, borderRadius: radius.pill, overflow: 'hidden' },
  gaugeFill: { height: '100%', borderRadius: radius.pill },
  requests: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    minHeight: touchTarget + 4,
    paddingHorizontal: space[4],
    borderRadius: radius.lg,
  },
  member: { paddingHorizontal: space[2], borderBottomWidth: StyleSheet.hairlineWidth },
  none: { paddingTop: space[6] },
  empty: { flex: 1, minHeight: 320, gap: space[4], paddingHorizontal: space[2] },
});
