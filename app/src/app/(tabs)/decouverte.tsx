import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState, type ComponentType } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  ChercherIcon,
  DecouverteIcon,
  InviterIcon,
  PhotoIcon,
  TribuIcon,
  type IconProps,
} from '@/brand/generated/icons';
import { tokens } from '@/brand/generated/tokens';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { ErrorText } from '@/components/ErrorText';
import { PersonRow } from '@/components/PersonRow';
import { Text } from '@/components/Text';
import { Braises } from '@/features/auth/grotte/Braises';
import { inviteLink } from '@/features/invite/link';
import { formatPostDate } from '@/features/posts/display';
import { useMyProfile } from '@/features/profile/hooks';
import {
  useMaxLinks,
  useMyTribe,
  useOutgoingRequests,
  usePersonAction,
  useSearchProfiles,
} from '@/features/tribe/hooks';
import { spotsLeft } from '@/features/tribe/relationship';
import { fr } from '@/i18n/fr';
import { useStatusCorner } from '@/lib/status-corner';
import { fonts, fontSize, pigments, radius, space, touchTarget, useTheme } from '@/theme';

const FIGURES = 7;
const HERO = 168;

/** Une personne peinte, bras tendus vers ses voisins : la chaîne de la tribu. */
function Figure({ lit }: { lit: boolean }) {
  const body = lit ? tokens.color.dark.text : pigments.terreDeSienne;
  return (
    <Svg width={34} height={41} viewBox="0 0 100 120" style={styles.figure} accessible={false}>
      <Circle cx={50} cy={20} r={13} fill={lit ? pigments.braise : '#6B4A38'} />
      <Path
        d="M50 36 L50 76 M50 44 L4 70 M50 44 L96 70 M50 76 L32 112 M50 76 L68 112"
        stroke={body}
        strokeWidth={10}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}

type OptionProps = {
  icon: ComponentType<IconProps>;
  title: string;
  body: string;
  tint: string;
  onPress: () => void;
};

function Option({ icon: Icon, title, body, tint, onPress }: OptionProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${body}`}
      style={({ pressed }) => [
        styles.option,
        { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.8 : 1 },
      ]}>
      <View style={[styles.optionIcon, { backgroundColor: tint }]}>
        <Icon size={28} color={tokens.color.light.text} />
      </View>
      <Text variant="bodyStrong" align="center" numberOfLines={1}>
        {title}
      </Text>
      <Text variant="label" tone="muted" align="center" numberOfLines={2}>
        {body}
      </Text>
    </Pressable>
  );
}

export default function DiscoverScreen() {
  const router = useRouter();
  const { colors, scheme } = useTheme();
  const insets = useSafeAreaInsets();
  const corner = useStatusCorner();
  const duo = corner.height > 0;
  const { width } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const [heroHeight, setHeroHeight] = useState(0);
  // Les braises ne tournent que quand l'onglet est à l'écran.
  const [focused, setFocused] = useState(false);
  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      return () => setFocused(false);
    }, []),
  );
  const [input, setInput] = useState('');
  const search = useSearchProfiles(input);
  const results = search.data ?? [];
  const profile = useMyProfile();
  const members = useMyTribe();
  const max = useMaxLinks();
  const outgoing = useOutgoingRequests();
  const act = usePersonAction();
  const [shareFailed, setShareFailed] = useState(false);

  const count = members.data?.length ?? 0;
  const left = spotsLeft(count, max);
  const lit = Math.max(1, Math.min(FIGURES, Math.round((count / max) * FIGURES)));
  // La grotte reste sombre dans les deux thèmes ; en sombre, elle se détache du fond par sa teinte.
  const cave = scheme === 'dark' ? colors.surface : pigments.charbon;

  const shareLink = async () => {
    const username = profile.data?.username;
    if (!username) return;
    setShareFailed(false);
    try {
      // Sur le web, le partage du système n'existe pas partout : on ouvre l'écran d'invitation.
      if (Platform.OS === 'web') router.push('/inviter');
      else await Share.share({ message: fr.invite.shareMessage(inviteLink(username)) });
    } catch {
      setShareFailed(true);
    }
  };

  const openPerson = (id: string) => router.push({ pathname: '/personne/[id]', params: { id } });

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: space[8] }}
        contentInsetAdjustmentBehavior="never">
        <View
          onLayout={(event) => setHeroHeight(event.nativeEvent.layout.height)}
          style={[
            styles.hero,
            duo
              ? { backgroundColor: cave, paddingTop: space[8] }
              : { backgroundColor: cave, paddingTop: insets.top + space[3], minHeight: insets.top + HERO },
            scheme === 'dark' ? { borderColor: colors.border, borderWidth: 1, borderTopWidth: 0 } : null,
          ]}>
          <View style={[styles.glow]} />
          {/* Des braises montent lentement du fond de la grotte, comme à l'entrée de l'app. */}
          {heroHeight > 0 ? (
            <Braises
              x={width * 0.72}
              y={heroHeight - space[6]}
              largeur={Math.round(width * 0.5)}
              nombre={9}
              montee={heroHeight * 0.8}
              arret={!focused || reduceMotion}
            />
          ) : null}
          {/* iPhone Duo : tout l'en-tête se range à gauche de la pastille de l'heure, dès le haut. */}
          <View style={{ paddingRight: corner.width, gap: space[2] }}>
            <Text variant="title" accessibilityRole="header" style={styles.title}>
              {fr.discover.title}
            </Text>
            <Text variant="display" style={styles.tagline}>
              {fr.discover.tagline(left)}
            </Text>
            <View style={styles.chain} accessible accessibilityLabel={fr.tribe.count(count, max)}>
              {Array.from({ length: FIGURES }, (_, index) => (
                <Figure key={index} lit={index < lit} />
              ))}
            </View>
          </View>
        </View>

        <View style={styles.searchWrap}>
          <View
            style={[
              styles.search,
              { backgroundColor: colors.surface, borderColor: colors.border, shadowColor: '#1F1A17' },
            ]}>
            <ChercherIcon size={22} color={colors.text} />
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder={fr.discover.searchPlaceholder}
              placeholderTextColor={colors.textMuted}
              accessibilityLabel={fr.discover.searchLabel}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="search"
              maxLength={60}
              style={[styles.input, { color: colors.text }]}
            />
          </View>
        </View>

        <View style={styles.body}>
          {search.active ? (
            search.waiting ? (
              <Text tone="muted" align="center" style={styles.note} accessibilityLiveRegion="polite">
                {fr.discover.searching}
              </Text>
            ) : search.isError ? (
              <ErrorText message={fr.discover.searchError} />
            ) : results.length === 0 ? (
              <EmptyState
                icon={DecouverteIcon}
                title={fr.discover.noResultTitle}
                body={fr.discover.noResultBody}
              />
            ) : (
              <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                {results.map((person) => (
                  <PersonRow key={person.id} person={person} onPress={() => openPerson(person.id)} />
                ))}
              </View>
            )
          ) : (
            <>
              <View style={styles.options}>
                <Option
                  icon={InviterIcon}
                  title={fr.discover.linkTitle}
                  body={fr.discover.linkBody}
                  tint="#F2D9C9"
                  onPress={() => void shareLink()}
                />
                <Option
                  icon={PhotoIcon}
                  title={fr.discover.qrTitle}
                  body={fr.discover.qrBody}
                  tint="#EFDDB8"
                  onPress={() => router.push('/inviter')}
                />
                <Option
                  icon={TribuIcon}
                  title={fr.discover.tribeTitle}
                  body={fr.discover.tribeBody(count, max)}
                  tint="#DCE0CC"
                  onPress={() => router.push('/ma-tribu')}
                />
              </View>
              <ErrorText message={shareFailed ? fr.invite.failed : null} />

              {(outgoing.data?.length ?? 0) > 0 ? (
                <View style={[styles.card, styles.dashed, { borderColor: colors.highlight }]}>
                  <Text variant="label" tone="muted" style={styles.section} accessibilityRole="header">
                    {fr.discover.sentTitle.toUpperCase()}
                  </Text>
                  {outgoing.data?.map((request) => (
                    <View key={request.id} style={styles.sentRow}>
                      <View style={styles.flex}>
                        <PersonRow person={request.to} onPress={() => openPerson(request.to.id)} />
                        <Text variant="label" tone="muted" style={styles.sentWhen}>
                          {fr.discover.sentAgo(formatPostDate(request.createdAt).toLowerCase())}
                        </Text>
                      </View>
                      <Button
                        label={fr.discover.cancel}
                        variant="secondary"
                        loading={act.isPending && act.variables?.requestId === request.id}
                        disabled={act.isPending}
                        onPress={() =>
                          act.mutate({ action: 'cancel', personId: request.to.id, requestId: request.id })
                        }
                        style={styles.cancel}
                      />
                    </View>
                  ))}
                </View>
              ) : null}
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  hero: {
    paddingHorizontal: space[5],
    paddingBottom: space[10],
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    overflow: 'hidden',
    gap: space[2],
  },
  glow: {
    position: 'absolute',
    right: -60,
    bottom: -80,
    width: 280,
    height: 200,
    borderRadius: 140,
    backgroundColor: 'rgba(232,135,90,0.16)',
  },
  title: { fontFamily: fonts.headingHeavy, fontSize: 30, lineHeight: 34, color: tokens.color.dark.text },
  tagline: { fontSize: fontSize.xl, lineHeight: fontSize.xl * 1.15, color: pigments.ocreJauneVif },
  chain: { flexDirection: 'row', paddingLeft: space[2] },
  figure: { marginLeft: -6 },
  searchWrap: { paddingHorizontal: space[5], marginTop: -28 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    minHeight: 54,
    paddingHorizontal: space[4],
    borderRadius: radius.pill,
    borderWidth: 1,
    shadowOpacity: 0.16,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  input: { flex: 1, minHeight: touchTarget, fontFamily: fonts.body, fontSize: fontSize.md },
  body: { paddingHorizontal: space[5], paddingTop: space[4], gap: space[4] },
  note: { paddingTop: space[4] },
  options: { flexDirection: 'row', gap: space[2] },
  option: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    gap: space[2],
    paddingVertical: space[4],
    paddingHorizontal: space[2],
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  optionIcon: { width: 54, height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center' },
  card: { borderRadius: radius.lg, borderWidth: 1, paddingHorizontal: space[4], paddingVertical: space[2] },
  dashed: { borderStyle: 'dashed', borderWidth: 1.5 },
  section: { paddingTop: space[2], letterSpacing: 0.8, fontFamily: fonts.bodySemibold },
  sentRow: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  sentWhen: { marginTop: -space[2], marginLeft: 48 + space[3], paddingBottom: space[2] },
  cancel: { minHeight: 40, paddingHorizontal: space[4] },
});
