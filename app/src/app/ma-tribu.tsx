import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TribuIcon } from '@/brand/generated/icons';
import { BackHeader } from '@/components/BackHeader';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { ErrorText } from '@/components/ErrorText';
import { LoadError } from '@/components/LoadError';
import { PersonRow } from '@/components/PersonRow';
import { Text } from '@/components/Text';
import {
  useIncomingRequests,
  useMaxLinks,
  useMyTribe,
  usePersonAction,
  useQuietMembers,
} from '@/features/tribe/hooks';
import { spotsLeft } from '@/features/tribe/relationship';
import { fr } from '@/i18n/fr';
import { errorMessage } from '@/lib/errors';
import { radius, space, useTheme } from '@/theme';

export default function MyTribeScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const members = useMyTribe();
  const requests = useIncomingRequests();
  const max = useMaxLinks();
  const quiet = useQuietMembers();
  const act = usePersonAction();
  const [answering, setAnswering] = useState<string | null>(null);

  const open = (id: string) => router.push({ pathname: '/personne/[id]', params: { id } });

  const frame = (children: ReactNode) => (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <BackHeader title={fr.tribe.title} onBack={() => router.back()} />
      {children}
    </View>
  );

  if (members.isPending || requests.isPending) return frame(null);
  if (members.isError || requests.isError) {
    return frame(
      <LoadError
        message={fr.tribe.loadError}
        onRetry={() => {
          void members.refetch();
          void requests.refetch();
        }}
      />,
    );
  }

  const count = members.data.length;
  const left = spotsLeft(count, max);
  const answer = (requestId: string, personId: string, accept: boolean) => {
    setAnswering(requestId);
    act.mutate(
      { action: accept ? 'accept' : 'decline', personId, requestId },
      { onSettled: () => setAnswering(null) },
    );
  };

  return frame(
    <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + space[8] }]}>
      <View style={styles.summary}>
        <Text variant="title" align="center">
          {fr.tribe.count(count, max)}
        </Text>
        <Text tone={left === 0 ? 'accent' : 'muted'} align="center">
          {left === 0 ? fr.tribe.full : fr.tribe.spotsLeft(left)}
        </Text>
      </View>

      <Button label={fr.invite.open} variant="secondary" onPress={() => router.push('/inviter')} />

      <ErrorText message={act.isError ? errorMessage(act.error) : null} />

      {requests.data.length > 0 ? (
        <View style={styles.section}>
          <Text variant="heading" accessibilityRole="header">
            {fr.tribe.requestsTitle}
          </Text>
          {requests.data.map((request) => (
            <PersonRow key={request.id} person={request.from} onPress={() => open(request.from.id)}>
              <Button
                label={fr.tribe.accept}
                loading={answering === request.id && act.variables?.action === 'accept'}
                disabled={act.isPending}
                onPress={() => answer(request.id, request.from.id, true)}
                style={styles.answer}
              />
              <Button
                label={fr.tribe.decline}
                variant="secondary"
                loading={answering === request.id && act.variables?.action === 'decline'}
                disabled={act.isPending}
                onPress={() => answer(request.id, request.from.id, false)}
                style={styles.answer}
              />
            </PersonRow>
          ))}
        </View>
      ) : null}

      {quiet.length > 0 ? (
        <View style={[styles.health, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text variant="heading" accessibilityRole="header">
            {fr.tribe.healthTitle}
          </Text>
          <Text tone="muted">{fr.tribe.healthBody}</Text>
          {quiet.map((member) => (
            <PersonRow key={member.id} person={member} onPress={() => open(member.id)} />
          ))}
        </View>
      ) : null}

      {count > 0 ? (
        <View style={styles.section}>
          <Text variant="heading" accessibilityRole="header">
            {fr.tribe.membersTitle}
          </Text>
          {members.data.map((member) => (
            <PersonRow key={member.id} person={member} onPress={() => open(member.id)} />
          ))}
        </View>
      ) : (
        <View style={styles.empty}>
          <EmptyState icon={TribuIcon} title={fr.tribe.emptyTitle} body={fr.tribe.emptyBody} />
          <Button label={fr.tribe.findPeople} onPress={() => router.navigate('/decouverte')} />
        </View>
      )}
    </ScrollView>,
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: space[5], paddingTop: space[3], gap: space[6] },
  summary: { gap: space[1] },
  section: { gap: space[2] },
  health: { gap: space[2], padding: space[4], borderRadius: radius.lg, borderWidth: 1 },
  answer: { flex: 1 },
  empty: { flex: 1, minHeight: 320, gap: space[5], paddingBottom: space[6] },
});
