import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MoiIcon, PhotoIcon, RetourIcon, VideoIcon } from '@/brand/generated/icons';
import { tokens } from '@/brand/generated/tokens';
import { BackHeader } from '@/components/BackHeader';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { FireButton, FireHead, GrilleIcon, ParagrapheIcon, type FireFilter } from '@/components/FireHead';
import { ErrorText } from '@/components/ErrorText';
import { LoadError } from '@/components/LoadError';
import { GRID_SIDE, PostGrid } from '@/components/PostGrid';
import { PersonOptionsSheet, type QuietAction } from '@/components/PersonOptionsSheet';
import { Text } from '@/components/Text';
import { usePostKinds, usePostsBy } from '@/features/posts/hooks';
import type { PostFilter } from '@/features/posts/kinds';
import { useAvatarUrl } from '@/features/profile/hooks';
import {
  useLinkCount,
  useMaxLinks,
  usePerson,
  usePersonAction,
  useRelationship,
} from '@/features/tribe/hooks';
import { actionsFor, type PersonAction } from '@/features/tribe/relationship';
import { fr } from '@/i18n/fr';
import { errorMessage } from '@/lib/errors';
import { space, useTheme } from '@/theme';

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
  const params = useLocalSearchParams<{ id: string }>();
  // L'identifiant vient de l'adresse de l'écran : on ne l'envoie à la base que s'il a la bonne forme.
  const id = typeof params.id === 'string' && UUID.test(params.id) ? params.id : undefined;

  const person = usePerson(id);
  const relationship = useRelationship(id);
  const act = usePersonAction();
  const avatar = useAvatarUrl(person.data?.avatar_path);
  // Les publications ne sont visibles (et demandées) que pour un membre de ma tribu.
  const linked = relationship.data?.status === 'linked';
  const posts = usePostsBy(id, linked);
  const counts = usePostKinds(id, linked);
  const tribeSize = useLinkCount(id);
  const max = useMaxLinks();
  const [filter, setFilter] = useState<PostFilter>('all');
  // Retirer et Bloquer sont rangés derrière « ⋯ » (JC, 20 déc.). Le numéro change à chaque
  // ouverture : le panneau repart toujours du menu.
  const [options, setOptions] = useState({ open: false, turn: 0 });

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

  const press = (action: PersonAction) => {
    act.reset();
    act.mutate({ action, personId: id, requestId });
  };
  const confirmQuiet = (action: QuietAction) =>
    act.mutate(
      { action, personId: id, requestId },
      { onSuccess: () => setOptions((current) => ({ ...current, open: false })) },
    );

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
  // Dans ma tribu, ses publications parlent d'elles-mêmes : pas de ligne d'état.
  const statusLine = status === 'none' || status === 'linked' ? null : fr.person.status[status];
  const all = actionsFor(status);
  const quiet = all.filter((action): action is QuietAction => action === 'remove' || action === 'block');
  const shown = all.filter((action) => action !== 'remove' && action !== 'block');

  const kindCounts = counts.data ?? { all: 0, photo: 0, video: 0, text: 0 };
  const members = tribeSize.data ?? 0;
  const filters: FireFilter<PostFilter>[] = [
    {
      key: 'all',
      icon: GrilleIcon,
      count: kindCounts.all,
      label: fr.profile.filterLabel.all(kindCounts.all),
    },
    {
      key: 'photo',
      icon: PhotoIcon,
      count: kindCounts.photo,
      label: fr.profile.filterLabel.photo(kindCounts.photo),
    },
    {
      key: 'video',
      icon: VideoIcon,
      count: kindCounts.video,
      label: fr.profile.filterLabel.video(kindCounts.video),
    },
    {
      key: 'text',
      icon: ParagrapheIcon,
      count: kindCounts.text,
      label: fr.profile.filterLabel.text(kindCounts.text),
    },
  ];

  const top = (
    <FireHead
      name={name}
      username={profile.username}
      bio={profile.bio}
      avatarUri={avatar.data}
      members={members}
      membersLabel={fr.profile.circleLabel(members, max)}
      left={
        <FireButton label={fr.common.back} onPress={() => router.back()}>
          <RetourIcon size={22} color={tokens.color.dark.text} />
        </FireButton>
      }
      right={
        quiet.length > 0 ? (
          <FireButton
            label={fr.person.moreLabel(name)}
            onPress={() => {
              act.reset();
              setOptions((current) => ({ open: true, turn: current.turn + 1 }));
            }}>
            <View style={styles.dots}>
              {[0, 1, 2].map((dot) => (
                <View key={dot} style={styles.dot} />
              ))}
            </View>
          </FireButton>
        ) : undefined
      }
      filters={linked ? filters : undefined}
      active={filter}
      onFilter={setFilter}
    />
  );

  const sheet = (
    <PersonOptionsSheet
      key={options.turn}
      actions={quiet}
      visible={options.open}
      onClose={() => setOptions((current) => ({ ...current, open: false }))}
      onConfirm={confirmQuiet}
      pending={act.isPending}
      error={act.isError ? errorMessage(act.error) : null}
    />
  );

  // Dans ma tribu, rien entre son nom et ses publications, sauf une erreur à montrer.
  const bare = linked && !(act.isError && !options.open);

  const header = (
    <View>
      {top}
      {sheet}
      <View style={bare ? styles.bare : styles.content}>
        {statusLine ? (
          <Text variant="bodyStrong" tone="accent" accessibilityLiveRegion="polite">
            {statusLine}
          </Text>
        ) : null}

        <ErrorText message={act.isError && !options.open ? errorMessage(act.error) : null} />

        {shown.length > 0 ? (
          <View style={styles.actions}>
            {shown.map((action) => (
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
        ) : null}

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
        onRefresh={() => {
          void relationship.refetch();
          void counts.refetch();
        }}
        headerUnderStatusBar
        filter={filter}
        header={header}
        empty={
          filter === 'all' ? (
            <View style={styles.empty}>
              <EmptyState icon={MoiIcon} title={fr.person.noPostTitle} body={fr.person.noPostBody} />
            </View>
          ) : (
            <Text tone="muted" align="center" style={styles.none}>
              {fr.profile.filterEmpty[filter]}
            </Text>
          )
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
  actions: { gap: space[3] },
  bare: { height: 0 },
  none: { paddingTop: space[6] },
  dots: { flexDirection: 'row', gap: 4 },
  dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: tokens.color.dark.text },
  private: { gap: space[1], paddingTop: space[5], borderTopWidth: 1 },
});
