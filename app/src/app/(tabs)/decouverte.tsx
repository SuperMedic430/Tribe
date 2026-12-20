import { Image } from 'expo-image';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef, useState, type ComponentRef, type ComponentType } from 'react';
import {
  Keyboard,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  TextInput,
  useWindowDimensions,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import Animated, { interpolate, useAnimatedStyle, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import {
  ChercherIcon,
  DecouverteIcon,
  InviterIcon,
  TribuIcon,
  type IconProps,
} from '@/brand/generated/icons';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { ErrorText } from '@/components/ErrorText';
import { useLoop } from '@/components/HomeScenes';
import { PersonRow } from '@/components/PersonRow';
import { Text } from '@/components/Text';
import { TribeRing } from '@/components/TribeRing';
import { Braises } from '@/features/auth/grotte/Braises';
import { inviteLink } from '@/features/invite/link';
import { formatPostDate } from '@/features/posts/display';
import { useAvatarUrl, useMyProfile } from '@/features/profile/hooks';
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

/**
 * Découverte, version « La grotte » choisie par JC le 20 déc. : la paroi peinte en fond, ma photo en
 * haut à gauche comme dans le profil, ma tribu en cercle (un humain par ami) avec la recherche au
 * centre, et les trois façons d'ajouter quelqu'un en bas, sur les roches.
 */
const images = {
  paroiJour: require('../../../assets/grotte/paroi-jour.webp'),
  paroiNuit: require('../../../assets/grotte/paroi-nuit.webp'),
  avant: require('../../../assets/grotte/avant.webp'),
  avantNuit: require('../../../assets/grotte/avant-nuit.webp'),
};
const AVANT_RATIO = 519 / 1400;
/** Rayon du cercle de la limite sur un iPhone ordinaire (maquette 390 × 844). */
const LIMIT_MAX = 176;
/** Le bouton + de la barre d’onglets dépasse d’environ 22 points au-dessus d’elle : les 3 façons restent au-dessus. */
const PLUS_OVERHANG = 30;

/** Un code QR stylisé, tout en couleur du texte. */
function QrIcon({ size = 24, color }: IconProps) {
  return (
    <Svg viewBox="0 0 24 24" width={size} height={size} fill="none" accessible={false}>
      <Path
        d="M4.5 3 H8.5 A1.5 1.5 0 0 1 10 4.5 V8.5 A1.5 1.5 0 0 1 8.5 10 H4.5 A1.5 1.5 0 0 1 3 8.5 V4.5 A1.5 1.5 0 0 1 4.5 3 Z M15.5 3 H19.5 A1.5 1.5 0 0 1 21 4.5 V8.5 A1.5 1.5 0 0 1 19.5 10 H15.5 A1.5 1.5 0 0 1 14 8.5 V4.5 A1.5 1.5 0 0 1 15.5 3 Z M4.5 14 H8.5 A1.5 1.5 0 0 1 10 15.5 V19.5 A1.5 1.5 0 0 1 8.5 21 H4.5 A1.5 1.5 0 0 1 3 19.5 V15.5 A1.5 1.5 0 0 1 4.5 14 Z"
        stroke={color}
        strokeWidth={2.2}
      />
      <Path
        d="M14 14 H16.5 M14 17.5 V21 M17.5 17.5 H21 M21 14 V15"
        stroke={color}
        strokeWidth={2.2}
        strokeLinecap="round"
      />
    </Svg>
  );
}

type WayProps = {
  icon: ComponentType<IconProps>;
  title: string;
  body: string;
  onPress: () => void;
};

/** Une des trois façons d'ajouter quelqu'un : une pierre ronde, son nom dessous. */
function Way({ icon: Icon, title, body, onPress }: WayProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${body}`}
      style={({ pressed }) => [styles.way, { opacity: pressed ? 0.75 : 1 }]}>
      <View style={[styles.wayStone, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Icon size={26} color={colors.text} />
      </View>
      <View style={[styles.wayLabel, { backgroundColor: `${colors.background}D9` }]}>
        <Text variant="caption" align="center" numberOfLines={1} style={{ fontFamily: fonts.bodySemibold }}>
          {title}
        </Text>
        <Text variant="label" tone="muted" align="center" numberOfLines={1}>
          {body}
        </Text>
      </View>
    </Pressable>
  );
}

/** La paroi, la lueur de la torche qui vacille, l'ombre des bords et le haut éclairci pour le titre. */
function Paroi({ dark, still, centerY }: { dark: boolean; still: boolean; centerY: number }) {
  const { colors } = useTheme();
  const flicker = useLoop(4500, still);
  const torch = useAnimatedStyle(() => ({
    opacity: interpolate(
      flicker.value,
      [0, 0.18, 0.31, 0.47, 0.63, 0.8, 1],
      [0.85, 1, 0.78, 0.95, 0.82, 1, 0.85],
    ),
  }));
  const light = dark ? '#E8965A' : '#FFECC8';
  const shade = dark ? '#080605' : '#785A3C';
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Image
        source={dark ? images.paroiNuit : images.paroiJour}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        accessible={false}
      />
      <Animated.View style={[StyleSheet.absoluteFill, torch]}>
        <Svg width="100%" height="100%" preserveAspectRatio="none" accessible={false}>
          <Defs>
            <RadialGradient id="torche" cx="50%" cy={`${Math.round(centerY * 100)}%`} rx="75%" ry="50%">
              <Stop offset="0" stopColor={light} stopOpacity={dark ? 0.3 : 0.45} />
              <Stop offset="0.6" stopColor={light} stopOpacity={0} />
              <Stop offset="1" stopColor={shade} stopOpacity={dark ? 0.62 : 0.16} />
            </RadialGradient>
          </Defs>
          <Rect x="0" y="0" width="100%" height="100%" fill="url(#torche)" />
        </Svg>
      </Animated.View>
      <Svg style={styles.topShade} width="100%" height="100%" preserveAspectRatio="none" accessible={false}>
        <Defs>
          <LinearGradient id="haut" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.background} stopOpacity={0.95} />
            <Stop offset="0.55" stopColor={colors.background} stopOpacity={0.7} />
            <Stop offset="1" stopColor={colors.background} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#haut)" />
      </Svg>
    </View>
  );
}

export default function DiscoverScreen() {
  const router = useRouter();
  const { colors, scheme } = useTheme();
  const dark = scheme === 'dark';
  const insets = useSafeAreaInsets();
  const corner = useStatusCorner();
  const duo = corner.height > 0;
  const { width } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  // La torche et la poussière ne bougent que quand l'onglet est à l'écran.
  const [focused, setFocused] = useState(false);
  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      return () => setFocused(false);
    }, []),
  );
  const still = !focused || reduceMotion;

  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const field = useRef<ComponentRef<typeof TextInput>>(null);
  const search = useSearchProfiles(input);
  const results = search.data ?? [];
  const profile = useMyProfile();
  const avatar = useAvatarUrl(profile.data?.avatar_path);
  const members = useMyTribe();
  const max = useMaxLinks();
  const outgoing = useOutgoingRequests();
  const act = usePersonAction();
  const [shareFailed, setShareFailed] = useState(false);
  const [area, setArea] = useState({ width: 0, height: 0, top: 0 });
  const [root, setRoot] = useState(0);

  const count = members.data?.length ?? 0;
  const left = spotsLeft(count, max);
  const name = profile.data?.display_name || profile.data?.username || '';
  // En cherchant, le cercle laisse la place aux résultats.
  const searching = typing || input.trim().length > 0;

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
  const stopSearching = () => {
    setInput('');
    setTyping(false);
    field.current?.blur();
    Keyboard.dismiss();
  };

  // Le cercle prend toute la place entre l'en-tête et les trois façons, jusqu'à la taille de la maquette.
  const limit = Math.max(
    0,
    Math.min(LIMIT_MAX, (Math.min(area.width - space[6], area.height - space[4]) - 8) / 2),
  );
  const searchWidth = Math.round(limit * 1.0);
  const onArea = (event: LayoutChangeEvent) => {
    const { width: w, height: h, y } = event.nativeEvent.layout;
    setArea({ width: w, height: h, top: y });
  };
  const centerY = root > 0 && area.height > 0 ? (area.top + area.height / 2) / root : 0.45;
  const avantWidth = width * 1.3;

  const searchBox = (compact: boolean) => (
    <View
      style={[
        styles.search,
        compact ? styles.searchCompact : null,
        { backgroundColor: colors.surface, borderColor: colors.border, shadowColor: '#1F1A17' },
        compact ? { width: searchWidth } : null,
      ]}>
      <ChercherIcon size={compact ? 20 : 22} color={colors.text} />
      <TextInput
        ref={field}
        value={input}
        onChangeText={setInput}
        onFocus={() => setTyping(true)}
        onBlur={() => setTyping(false)}
        placeholder={compact ? fr.discover.searchShort : fr.discover.searchPlaceholder}
        placeholderTextColor={colors.textMuted}
        accessibilityLabel={fr.discover.searchLabel}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        maxLength={60}
        style={[styles.input, { color: colors.text }]}
      />
    </View>
  );

  const header = (
    <View
      style={[
        styles.header,
        { paddingTop: duo ? space[8] : insets.top + space[2], paddingRight: space[5] + corner.width },
      ]}>
      <Pressable
        onPress={() => router.navigate('/profil')}
        accessibilityRole="button"
        accessibilityLabel={fr.discover.myProfile}
        style={[styles.me, { borderColor: colors.surface }]}>
        <Avatar uri={avatar.data} name={name} size={duo ? 46 : 52} />
      </Pressable>
      <View style={styles.flex}>
        <Text variant="title" accessibilityRole="header" style={styles.title}>
          {fr.discover.title}
        </Text>
        <Text
          variant="display"
          style={[styles.tagline, { color: dark ? pigments.ocreJauneVif : pigments.terreDeSienne }]}>
          {left === 0 ? fr.tribe.fullShort : fr.tribe.spotsLeft(left)}
        </Text>
      </View>
    </View>
  );

  return (
    <View
      style={[styles.root, { backgroundColor: colors.background }]}
      onLayout={(e) => setRoot(e.nativeEvent.layout.height)}>
      <Paroi dark={dark} still={still} centerY={centerY} />

      {searching ? (
        <View style={styles.flex}>
          {header}
          <View style={styles.searchRow}>
            <View style={styles.flex}>{searchBox(false)}</View>
            <Pressable
              onPress={stopSearching}
              accessibilityRole="button"
              style={styles.cancelSearch}
              hitSlop={8}>
              <Text variant="bodyStrong" tone="accent">
                {fr.discover.cancelSearch}
              </Text>
            </Pressable>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.results}>
            {!search.active ? (
              (outgoing.data?.length ?? 0) > 0 ? (
                <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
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
              ) : (
                <Text tone="muted" align="center" style={styles.note}>
                  {fr.discover.emptyBody}
                </Text>
              )
            ) : search.waiting ? (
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
            )}
          </ScrollView>
        </View>
      ) : (
        <View style={styles.flex}>
          {header}
          <View style={styles.area} onLayout={onArea}>
            {limit > 60 ? (
              <TribeRing
                limit={limit}
                count={count}
                ink={dark ? colors.accent : pigments.ocreRouge}
                line={colors.text}
                label={fr.discover.ringLabel(count, max)}
                onPressMember={(index) => {
                  const member = members.data?.[index];
                  if (member) openPerson(member.id);
                }}>
                <View style={[styles.center, { width: searchWidth }]}>
                  <Text
                    variant="display"
                    style={[styles.count, { textShadowColor: colors.background }]}
                    accessibilityLabel={fr.tribe.count(count, max)}>
                    {count}
                    <Text variant="caption" tone="muted">
                      {` ${fr.discover.of(max)}`}
                    </Text>
                  </Text>
                  {searchBox(true)}
                </View>
              </TribeRing>
            ) : null}
          </View>

          {/* Les roches de l'entrée de la grotte, sous les trois façons d'ajouter quelqu'un. */}
          <Image
            source={dark ? images.avantNuit : images.avant}
            style={[
              styles.avant,
              { width: avantWidth, height: avantWidth * AVANT_RATIO, left: (width - avantWidth) / 2 },
            ]}
            contentFit="cover"
            accessible={false}
          />
          {root > 0 ? (
            <Braises
              x={width / 2}
              y={root}
              largeur={Math.round(width * 0.9)}
              nombre={8}
              montee={root * 0.5}
              arret={still}
            />
          ) : null}
          <View style={[styles.ways, { paddingBottom: PLUS_OVERHANG }]}>
            <Way
              icon={InviterIcon}
              title={fr.discover.linkTitle}
              body={fr.discover.linkBody}
              onPress={() => void shareLink()}
            />
            <Way
              icon={QrIcon}
              title={fr.discover.qrTitle}
              body={fr.discover.qrBody}
              onPress={() => router.push('/inviter')}
            />
            <Way
              icon={TribuIcon}
              title={fr.discover.tribeTitle}
              body={fr.discover.tribeBody(count, max)}
              onPress={() => router.push('/ma-tribu')}
            />
          </View>
          <ErrorText message={shareFailed ? fr.invite.failed : null} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: 'hidden' },
  flex: { flex: 1 },
  topShade: { position: 'absolute', left: 0, right: 0, top: 0, height: 180 },
  header: { flexDirection: 'row', alignItems: 'center', gap: space[3], paddingLeft: space[5] },
  me: { borderWidth: 2.5, borderRadius: 40, overflow: 'hidden' },
  title: { fontFamily: fonts.headingHeavy, fontSize: 30, lineHeight: 34 },
  tagline: { fontSize: fontSize.xl, lineHeight: fontSize.xl * 1.15 },
  area: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  center: { alignItems: 'center', gap: space[2] },
  count: {
    fontSize: 30,
    lineHeight: 34,
    textShadowRadius: 10,
    textShadowOffset: { width: 0, height: 0 },
  },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    minHeight: 52,
    paddingHorizontal: space[4],
    borderRadius: radius.pill,
    borderWidth: 1,
    shadowOpacity: 0.16,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  searchCompact: { minHeight: touchTarget + 2, gap: space[2], paddingHorizontal: space[3] },
  input: { flex: 1, minWidth: 0, minHeight: touchTarget, fontFamily: fonts.body, fontSize: fontSize.md },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    paddingHorizontal: space[5],
    paddingTop: space[4],
  },
  cancelSearch: { minHeight: touchTarget, justifyContent: 'center' },
  results: { paddingHorizontal: space[5], paddingTop: space[4], paddingBottom: space[8], gap: space[4] },
  note: { paddingTop: space[4] },
  avant: { position: 'absolute', bottom: -space[6] },
  ways: { flexDirection: 'row', gap: space[2], paddingHorizontal: space[4] },
  way: { flex: 1, minWidth: 0, alignItems: 'center', gap: space[2] },
  wayStone: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wayLabel: { borderRadius: radius.md, paddingHorizontal: space[2], paddingVertical: 2, maxWidth: '100%' },
  card: { borderRadius: radius.lg, borderWidth: 1, paddingHorizontal: space[4], paddingVertical: space[2] },
  section: { paddingTop: space[2], letterSpacing: 0.8, fontFamily: fonts.bodySemibold },
  sentRow: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  sentWhen: { marginTop: -space[2], marginLeft: 48 + space[3], paddingBottom: space[2] },
  cancel: { minHeight: 40, paddingHorizontal: space[4] },
});
