import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { InviterIcon, MoiIcon, PhotoIcon, ReglagesIcon, TribuIcon } from '@/brand/generated/icons';
import { tokens } from '@/brand/generated/tokens';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { CoverCropper } from '@/components/CoverCropper';
import { ErrorText } from '@/components/ErrorText';
import { PersonRow } from '@/components/PersonRow';
import { SettingsSheet } from '@/components/SettingsSheet';
import { GRID_SIDE, PostGrid } from '@/components/PostGrid';
import { Text } from '@/components/Text';
import { usePostCount, usePostsBy } from '@/features/posts/hooks';
import {
  cropCover,
  PhotoPermissionError,
  pickCoverSource,
  type CoverSource,
} from '@/features/profile/avatar-image';
import { useAvatarUrl, useMyProfile, useSaveCover } from '@/features/profile/hooks';
import { useIncomingRequests, useMaxLinks, useMyTribe } from '@/features/tribe/hooks';
import { fr } from '@/i18n/fr';
import { useStatusCorner } from '@/lib/status-corner';
import { fonts, radius, space, touchTarget, useTheme } from '@/theme';

const AVATAR = 96;
const COVER = 150;
const ROUND = 44;

type Tab = 'posts' | 'tribe';

/** Un bouton rond posé sur l'image de fond : lisible sur une photo claire comme foncée. */
function CoverButton({
  label,
  onPress,
  children,
}: {
  label: string;
  onPress: () => void;
  children: React.ReactNode;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      style={({ pressed }) => [styles.round, { opacity: pressed ? 0.7 : 1 }]}>
      {children}
    </Pressable>
  );
}

function Pencil({ color }: { color: string }) {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" accessible={false}>
      <Path d="M4 20 L5 15 L16 4 L20 8 L9 19 Z" stroke={color} strokeWidth={2.4} strokeLinejoin="round" />
      <Path d="M13.5 6.5 L17.5 10.5" stroke={color} strokeWidth={2.4} strokeLinecap="round" />
    </Svg>
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const corner = useStatusCorner();
  const { data: profile } = useMyProfile();
  const avatar = useAvatarUrl(profile?.avatar_path);
  const cover = useAvatarUrl(profile?.cover_path);
  const saveCover = useSaveCover();
  const posts = usePostsBy(profile?.id);
  const postCount = usePostCount(profile?.id);
  const members = useMyTribe();
  const requests = useIncomingRequests();
  const max = useMaxLinks();
  const [tab, setTab] = useState<Tab>('posts');
  const [coverError, setCoverError] = useState<string | null>(null);
  const [coverSource, setCoverSource] = useState<CoverSource | null>(null);
  const [cropping, setCropping] = useState(false);
  // Le panneau des réglages. Le numéro change à chaque ouverture : il repart toujours du menu.
  const [settings, setSettings] = useState({ open: false, turn: 0 });

  if (!profile) return <View style={[styles.root, { backgroundColor: colors.background }]} />;

  const name = profile.display_name || profile.username;
  const count = members.data?.length ?? 0;
  const pending = requests.data?.length ?? 0;
  const published = postCount.data ?? 0;

  const coverHeight = insets.top + COVER;
  // Sur l'iPhone Duo, l'heure et le réseau occupent le coin en haut à droite : les boutons
  // de l'image de fond se rangent juste à sa gauche tant qu'ils sont à sa hauteur.
  const settingsTop = insets.top + space[2];
  const photoTop = coverHeight - space[3] - ROUND;
  const settingsRight = space[3] + corner.width;
  const photoRight = space[3] + (photoTop < corner.height ? corner.width : 0);

  const changeCover = async () => {
    setCoverError(null);
    try {
      const source = await pickCoverSource();
      if (source) setCoverSource(source);
    } catch (error) {
      setCoverError(
        error instanceof PhotoPermissionError ? fr.editProfile.photoPermission : fr.profile.coverError,
      );
    }
  };

  // La personne a choisi son cadre : on découpe la photo, puis on l'enregistre.
  const confirmCover = async (rect: Parameters<typeof cropCover>[1]) => {
    if (!coverSource) return;
    setCropping(true);
    try {
      const picked = await cropCover(coverSource, rect);
      saveCover.mutate(
        { profile, image: picked.data },
        {
          onSuccess: () => setCoverSource(null),
          onError: () => {
            setCoverSource(null);
            setCoverError(fr.profile.coverError);
          },
          onSettled: () => setCropping(false),
        },
      );
    } catch {
      setCropping(false);
      setCoverSource(null);
      setCoverError(fr.profile.coverError);
    }
  };

  const editProfile = () => router.push('/modifier-profil');

  const tabButton = (key: Tab, label: string, accessibilityLabel: string, dot = false) => {
    const active = tab === key;
    return (
      <Pressable
        onPress={() => setTab(key)}
        accessibilityRole="tab"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ selected: active }}
        hitSlop={{ top: 6, bottom: 6 }}
        style={[styles.tab, active && { backgroundColor: colors.surface }]}>
        <Text
          variant="bodyStrong"
          style={[styles.tabLabel, { color: active ? colors.text : colors.textMuted }]}>
          {label}
        </Text>
        {dot ? <View style={[styles.tabDot, { backgroundColor: colors.accent }]} /> : null}
      </Pressable>
    );
  };

  const header = (
    <View>
      <SettingsSheet
        key={settings.turn}
        visible={settings.open}
        onClose={() => setSettings((current) => ({ ...current, open: false }))}
      />
      <View style={[styles.cover, { height: coverHeight, backgroundColor: colors.surfaceSunken }]}>
        {cover.data ? (
          <Image
            source={{ uri: cover.data }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            transition={200}
            cachePolicy="memory"
            accessible={false}
          />
        ) : null}
        <View style={[styles.coverButton, { top: settingsTop, right: settingsRight }]}>
          <CoverButton
            label={fr.profile.settings}
            onPress={() => setSettings((turn) => ({ open: true, turn: turn.turn + 1 }))}>
            <ReglagesIcon size={22} color={tokens.color.dark.text} />
          </CoverButton>
        </View>
        <View style={[styles.coverButton, { top: photoTop, right: photoRight }]}>
          <CoverButton label={fr.profile.changeCover} onPress={() => void changeCover()}>
            <PhotoIcon size={22} color={tokens.color.dark.text} />
          </CoverButton>
        </View>
      </View>

      <View style={styles.identity}>
        <Pressable
          onPress={editProfile}
          accessibilityRole="button"
          accessibilityLabel={fr.profile.edit}
          style={styles.avatarWrap}>
          <View style={[styles.avatarRing, { borderColor: colors.background }]}>
            <Avatar uri={avatar.data} name={name} size={AVATAR} />
          </View>
          <View style={[styles.pencil, { backgroundColor: colors.text, borderColor: colors.background }]}>
            <Pencil color={colors.background} />
          </View>
        </Pressable>
        <Text variant="title" accessibilityRole="header" style={styles.name}>
          {name}
        </Text>
        <Text tone="muted">@{profile.username}</Text>
        {profile.bio ? <Text style={styles.bio}>{profile.bio}</Text> : null}
        <ErrorText message={coverError} />
      </View>
      {coverSource ? (
        <CoverCropper
          source={coverSource}
          frameHeight={coverHeight}
          name={name}
          avatarUri={avatar.data}
          avatarSize={AVATAR}
          saving={cropping}
          onCancel={() => setCoverSource(null)}
          onConfirm={(rect) => void confirmCover(rect)}
        />
      ) : null}

      <View accessibilityRole="tablist" style={[styles.tabs, { backgroundColor: colors.surfaceSunken }]}>
        {tabButton('posts', fr.profile.tabPosts(published), fr.profile.postsLabel(published))}
        {tabButton(
          'tribe',
          fr.profile.tabTribe(count),
          fr.profile.tabTribeLabel(count, pending),
          pending > 0,
        )}
      </View>
    </View>
  );

  const refreshAll = () => {
    void members.refetch();
    void requests.refetch();
    void postCount.refetch();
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
      errorMessage={fr.post.loadError}
      onOpen={(post) =>
        router.push({ pathname: '/publications/[auteur]', params: { auteur: profile.id, depuis: post.id } })
      }
      onRefresh={refreshAll}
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
  flex: { flex: 1 },
  cover: { marginHorizontal: -GRID_SIDE, overflow: 'hidden' },
  coverButton: { position: 'absolute' },
  round: {
    width: ROUND,
    height: ROUND,
    borderRadius: ROUND / 2,
    backgroundColor: 'rgba(20,17,15,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  identity: { paddingHorizontal: space[2], marginTop: -AVATAR / 2, gap: 2 },
  avatarWrap: { width: AVATAR + 6, height: AVATAR + 6, marginBottom: space[2] },
  avatarRing: { borderWidth: 3, borderRadius: AVATAR },
  pencil: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { fontFamily: fonts.headingHeavy, fontSize: 26, lineHeight: 30 },
  bio: { marginTop: space[2] },
  // JC (20 déc.) : la bascule prenait trop de place. Une pastille mince à deux segments.
  tabs: {
    flexDirection: 'row',
    marginTop: space[3],
    marginBottom: space[2],
    marginHorizontal: space[2],
    padding: 3,
    borderRadius: radius.pill,
  },
  tab: {
    flex: 1,
    height: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[2],
    borderRadius: radius.pill,
  },
  tabLabel: { fontSize: 14, lineHeight: 18 },
  tabDot: { width: 8, height: 8, borderRadius: 4 },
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
  empty: { flex: 1, minHeight: 320, gap: space[4], paddingHorizontal: space[2] },
});
