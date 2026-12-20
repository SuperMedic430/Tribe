import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MoiIcon, RetourIcon } from '@/brand/generated/icons';
import { tokens } from '@/brand/generated/tokens';
import { BackHeader } from '@/components/BackHeader';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { ErrorText } from '@/components/ErrorText';
import { LoadError } from '@/components/LoadError';
import { GRID_SIDE, PostGrid } from '@/components/PostGrid';
import { PROFILE_COVER, ProfileHead } from '@/components/ProfileHead';
import { Text } from '@/components/Text';
import { usePostsBy } from '@/features/posts/hooks';
import { useAvatarUrl } from '@/features/profile/hooks';
import { usePerson, usePersonAction, useRelationship } from '@/features/tribe/hooks';
import { actionsFor, type PersonAction } from '@/features/tribe/relationship';
import { fr } from '@/i18n/fr';
import { errorMessage } from '@/lib/errors';
import { useStatusCorner } from '@/lib/status-corner';
import { radius, space, useTheme } from '@/theme';

// Comme sur mon profil : le même haut de page (ProfileHead).
const ROUND = 44;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const BUTTON_VARIANT = {
  request: 'primary',
  accept: 'primary',
  decline: 'secondary',
  cancel: 'secondary',
  unblock: 'secondary',
  remove: 'danger',
  block: 'ghost',
} as const satisfies Record<PersonAction, string>;

export default function PersonScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const corner = useStatusCorner();
  const params = useLocalSearchParams<{ id: string }>();
  // L'identifiant vient de l'adresse de l'écran : on ne l'envoie à la base que s'il a la bonne forme.
  const id = typeof params.id === 'string' && UUID.test(params.id) ? params.id : undefined;

  const person = usePerson(id);
  const relationship = useRelationship(id);
  const act = usePersonAction();
  const avatar = useAvatarUrl(person.data?.avatar_path);
  const cover = useAvatarUrl(person.data?.cover_path);
  // Les publications ne sont visibles (et demandées) que pour un membre de ma tribu.
  const linked = relationship.data?.status === 'linked';
  const posts = usePostsBy(id, linked);
  const [confirming, setConfirming] = useState<'remove' | 'block' | null>(null);

  const frame = (children: ReactNode) => (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <BackHeader onBack={() => router.back()} />
      {children}
    </View>
  );

  if (id === undefined) {
    return frame(<EmptyState icon={MoiIcon} title={fr.person.goneTitle} body={fr.person.goneBody} />);
  }
  if (person.isPending || relationship.isPending) return frame(null);
  if (person.isError || relationship.isError) {
    return frame(
      <LoadError
        message={fr.person.loadError}
        onRetry={() => {
          void person.refetch();
          void relationship.refetch();
        }}
      />,
    );
  }

  const profile = person.data;
  const { status, requestId } = relationship.data;

  const launch = (action: PersonAction) => {
    setConfirming(null);
    act.mutate({ action, personId: id, requestId });
  };
  const press = (action: PersonAction) => {
    act.reset();
    if (action === 'remove' || action === 'block') setConfirming(action);
    else launch(action);
  };

  // Une personne bloquée m'est invisible : on ne montre que de quoi la débloquer.
  if (status === 'blocked') {
    return frame(
      <View style={[styles.content, styles.page]}>
        <Text variant="title" align="center">
          {fr.person.status.blocked}
        </Text>
        <Text tone="muted" align="center">
          {fr.person.blockedBody}
        </Text>
        <ErrorText message={act.isError ? errorMessage(act.error) : null} />
        <Button
          label={fr.person.actions.unblock}
          variant="secondary"
          loading={act.isPending}
          onPress={() => press('unblock')}
        />
      </View>,
    );
  }

  // Un profil pas encore terminé n'est pas montré : la personne n'a pas choisi son nom.
  if (!profile || profile.onboarded_at === null || status === 'self') {
    return frame(<EmptyState icon={MoiIcon} title={fr.person.goneTitle} body={fr.person.goneBody} />);
  }

  const name = profile.display_name || profile.username;
  const statusLine = status === 'none' ? null : fr.person.status[status];

  const coverHeight = insets.top + PROFILE_COVER;
  // Sur l'iPhone Duo, le nom ne passe pas sous le coin de l'heure s'il est à sa hauteur.
  const nameTop = coverHeight - space[2] - 45;
  const nameRight = space[3] + (nameTop < corner.height ? corner.width : 0);
  const top = (
    <View>
      <ProfileHead
        coverUri={cover.data}
        coverHeight={coverHeight}
        name={name}
        username={profile.username}
        bio={profile.bio}
        avatarUri={avatar.data}
        nameRight={nameRight}
        coverButtons={
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel={fr.common.back}
            hitSlop={6}
            style={({ pressed }) => [
              styles.round,
              { top: insets.top + space[2], left: space[3], opacity: pressed ? 0.7 : 1 },
            ]}>
            <RetourIcon size={22} color={tokens.color.dark.text} />
          </Pressable>
        }
      />
    </View>
  );

  const header = (
    <View>
      {top}
      <View style={styles.content}>
        {statusLine ? (
          <Text variant="bodyStrong" tone="accent" accessibilityLiveRegion="polite">
            {statusLine}
          </Text>
        ) : null}

        <ErrorText message={act.isError ? errorMessage(act.error) : null} />

        {confirming ? (
          <View style={[styles.confirm, { borderColor: colors.accent, backgroundColor: colors.surface }]}>
            <Text variant="heading">
              {confirming === 'remove' ? fr.person.confirm.removeTitle : fr.person.confirm.blockTitle}
            </Text>
            <Text>
              {confirming === 'remove' ? fr.person.confirm.removeBody : fr.person.confirm.blockBody}
            </Text>
            <Button
              label={confirming === 'remove' ? fr.person.confirm.yesRemove : fr.person.confirm.yesBlock}
              variant="accent"
              onPress={() => launch(confirming)}
            />
            <Button label={fr.common.cancel} variant="ghost" onPress={() => setConfirming(null)} />
          </View>
        ) : (
          <View style={styles.actions}>
            {actionsFor(status).map((action) => (
              <Button
                key={action}
                label={fr.person.actions[action]}
                variant={BUTTON_VARIANT[action]}
                loading={act.isPending && act.variables?.action === action}
                disabled={act.isPending}
                onPress={() => press(action)}
              />
            ))}
          </View>
        )}

        {status === 'linked' ? null : (
          <View style={[styles.private, { borderColor: colors.border }]}>
            <Text variant="bodyStrong" align="center">
              {fr.person.privateTitle}
            </Text>
            <Text tone="muted" align="center">
              {fr.person.privateBody}
            </Text>
          </View>
        )}
      </View>
    </View>
  );

  if (!linked) {
    return (
      <ScrollView
        style={[styles.root, { backgroundColor: colors.background }]}
        contentContainerStyle={styles.alone}
        contentInsetAdjustmentBehavior="never">
        {header}
      </ScrollView>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <PostGrid
        query={posts}
        errorMessage={fr.post.loadError}
        onOpen={(post) =>
          router.push({ pathname: '/publications/[auteur]', params: { auteur: profile.id, depuis: post.id } })
        }
        onRefresh={() => void relationship.refetch()}
        headerUnderStatusBar
        header={header}
        empty={
          <View style={styles.empty}>
            <EmptyState icon={MoiIcon} title={fr.person.noPostTitle} body={fr.person.noPostBody} />
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: space[2], paddingTop: space[4], paddingBottom: space[6], gap: space[4] },
  page: { paddingHorizontal: space[5] },
  // Sans grille (hors de ma tribu) : la même marge que la grille, pour une page identique.
  alone: { paddingHorizontal: GRID_SIDE, paddingBottom: space[8] },
  empty: { minHeight: 260 },
  round: {
    position: 'absolute',
    width: ROUND,
    height: ROUND,
    borderRadius: ROUND / 2,
    backgroundColor: 'rgba(20,17,15,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: { gap: space[3] },
  confirm: { gap: space[4], padding: space[5], borderRadius: radius.lg, borderWidth: 1.5 },
  private: { gap: space[1], paddingTop: space[5], borderTopWidth: 1 },
});
