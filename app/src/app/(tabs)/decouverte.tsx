import { Image } from 'expo-image';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef, useState, type ComponentRef, type ComponentType } from 'react';
import {
  Keyboard,
  LayoutAnimation,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  TextInput,
  useWindowDimensions,
  View,
  type LayoutChangeEvent,
  type ViewStyle,
} from 'react-native';
import Animated, { interpolate, useAnimatedStyle, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import { ChercherIcon, DecouverteIcon, type IconProps } from '@/brand/generated/icons';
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
import type { Profile } from '@/features/profile/api';
import { formatPostDate } from '@/features/posts/display';
import { useAvatarUrl, useMyProfile } from '@/features/profile/hooks';
import {
  useMaxLinks,
  useMyTribe,
  useOutgoingRequests,
  usePersonAction,
  useRelationship,
  useSearchProfiles,
} from '@/features/tribe/hooks';
import { spotsLeft } from '@/features/tribe/relationship';
import { fr } from '@/i18n/fr';
import { useKeyboardHeight } from '@/lib/keyboard';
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
/** La paroi peinte est verticale (756 × 1344). */
const PAROI_RATIO = 756 / 1344;
/** Rayon du cercle de la limite sur un iPhone ordinaire (maquette 390 × 844). */
const LIMIT_MAX = 176;
/** Sur un grand écran, le cercle grandit un peu, jusqu'à cette taille. */
const LIMIT_BIG = 236;
/** Le bouton + de la barre d’onglets dépasse d’environ 22 points au-dessus d’elle : les 3 façons restent au-dessus. */
const PLUS_OVERHANG = 30;
/** Hauteur du champ de recherche au centre du cercle. */
const FIELD_HEIGHT = 56;

/** Mon lien : deux maillons de chaîne enlacés, tout en couleur du texte. */
function LienIcon({ size = 24, color }: IconProps) {
  return (
    <Svg viewBox="0 0 24 24" width={size} height={size} fill="none" accessible={false}>
      <Path
        d="M10.2 13.8 A4 4 0 0 0 16 14 L19.2 10.8 A4 4 0 0 0 13.4 5.2 L12 6.6"
        stroke={color}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M13.8 10.2 A4 4 0 0 0 8 10 L4.8 13.2 A4 4 0 0 0 10.6 18.8 L12 17.4"
        stroke={color}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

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
  icon?: ComponentType<IconProps>;
  /** À la place de l'icône : un nombre (le nombre d'amis, sur Ma tribu). */
  value?: number;
  title: string;
  label?: string;
  onPress: () => void;
};

/** Une des trois façons d'ajouter quelqu'un : une pierre ronde, son nom dessous. */
function Way({ icon: Icon, value, title, label, onPress }: WayProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label ?? title}
      style={({ pressed }) => [styles.way, { opacity: pressed ? 0.75 : 1 }]}>
      <View style={[styles.wayStone, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        {value !== undefined ? (
          <Text variant="display" style={[styles.count, { color: colors.text }]}>
            {value}
          </Text>
        ) : Icon ? (
          <Icon size={26} color={colors.text} />
        ) : null}
      </View>
      <View style={[styles.wayLabel, { backgroundColor: `${colors.background}D9` }]}>
        <Text variant="caption" align="center" numberOfLines={1} style={{ fontFamily: fonts.bodySemibold }}>
          {title}
        </Text>
      </View>
    </Pressable>
  );
}

/** Une personne trouvée : on l'invite (ou on voit où on en est) sans quitter Découverte. */
function Found({ person, onOpen }: { person: Profile; onOpen: () => void }) {
  const { colors } = useTheme();
  const relationship = useRelationship(person.id);
  const act = usePersonAction();
  const status = relationship.data?.status;
  const requestId = relationship.data?.requestId ?? null;
  const busy = act.isPending || relationship.isFetching;
  const pill = (label: string, onPress: () => void, primary: boolean) => (
    <Pressable
      onPress={onPress}
      disabled={busy}
      accessibilityRole="button"
      accessibilityLabel={`${label} ${person.display_name || person.username}`}
      hitSlop={6}
      style={({ pressed }) => [
        styles.pill,
        primary
          ? { backgroundColor: colors.text }
          : { borderColor: colors.border, borderWidth: 1, backgroundColor: colors.surface },
        { opacity: pressed || busy ? 0.6 : 1 },
      ]}>
      <Text
        variant="caption"
        style={{ fontFamily: fonts.bodySemibold, color: primary ? colors.background : colors.text }}>
        {label}
      </Text>
    </Pressable>
  );
  return (
    <View style={styles.foundRow}>
      <View style={styles.flex}>
        <PersonRow person={person} onPress={onOpen} />
      </View>
      {status === 'none' ? (
        pill(
          fr.discover.invite,
          () => act.mutate({ action: 'request', personId: person.id, requestId }),
          true,
        )
      ) : status === 'request_received' ? (
        pill(
          fr.person.actions.accept,
          () => act.mutate({ action: 'accept', personId: person.id, requestId }),
          true,
        )
      ) : status === 'request_sent' ? (
        pill(fr.discover.sent, () => act.mutate({ action: 'cancel', personId: person.id, requestId }), false)
      ) : status === 'linked' ? (
        <Text variant="label" tone="muted">
          {fr.discover.inTribe}
        </Text>
      ) : null}
    </View>
  );
}

/**
 * Une image répétée côte à côte, une sur deux en miroir : les bords se rejoignent sans couture.
 * Sert sur les écrans plus larges que l'image (Duo déplié, grands Android) pour ne pas l'étirer.
 */
function MirrorTiles({
  source,
  tileWidth,
  tileHeight,
  width,
  style,
}: {
  source: number;
  tileWidth: number;
  tileHeight: number;
  width: number;
  style?: ViewStyle;
}) {
  // Un nombre impair de tuiles garde l'original au centre.
  const half = Math.max(0, Math.ceil((width / tileWidth - 1) / 2));
  const tiles = Array.from({ length: half * 2 + 1 }, (_, i) => i - half);
  return (
    <View pointerEvents="none" style={[{ width, height: tileHeight, overflow: 'hidden' }, style]}>
      {tiles.map((offset) => (
        <Image
          key={offset}
          source={source}
          contentFit="fill"
          accessible={false}
          style={{
            position: 'absolute',
            top: 0,
            width: tileWidth + 1,
            height: tileHeight,
            left: width / 2 - tileWidth / 2 + offset * tileWidth,
            transform: [{ scaleX: Math.abs(offset) % 2 === 1 ? -1 : 1 }],
          }}
        />
      ))}
    </View>
  );
}

/** La paroi, la lueur de la torche qui vacille, l'ombre des bords et le haut éclairci pour le titre. */
function Paroi({ dark, still, centerY }: { dark: boolean; still: boolean; centerY: number }) {
  const { colors } = useTheme();
  const [box, setBox] = useState({ width: 0, height: 0 });
  // Plus large que la paroi (Duo déplié, grand Android) : on la répète en miroir au lieu de la grossir.
  const wide = box.height > 0 && box.width / box.height > PAROI_RATIO;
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
    <View
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      onLayout={(e) => setBox({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}>
      {wide ? (
        <MirrorTiles
          source={dark ? images.paroiNuit : images.paroiJour}
          tileWidth={box.height * PAROI_RATIO}
          tileHeight={box.height}
          width={box.width}
        />
      ) : (
        <Image
          source={dark ? images.paroiNuit : images.paroiJour}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          accessible={false}
        />
      )}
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
  const { width, height: windowHeight } = useWindowDimensions();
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
  const keyboard = useKeyboardHeight();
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
  // JC (20 déc.) : on cherche sur place. Le champ monte en haut du cercle, les réponses s'ouvrent par-dessus.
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
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setInput('');
    setTyping(false);
    field.current?.blur();
    Keyboard.dismiss();
  };

  // Le cercle prend toute la place entre l'en-tête et les trois façons, jusqu'à la taille de la maquette.
  const limit = Math.max(
    0,
    Math.min(
      Math.min(LIMIT_BIG, Math.max(LIMIT_MAX, (Math.min(width, windowHeight) * LIMIT_MAX) / 390)),
      (Math.min(area.width - space[6], area.height - space[4]) - 8) / 2,
    ),
  );
  // JC (20 déc.) : une recherche plus grosse au centre, qui s'élargit quand on cherche.
  const searchWidth = searching ? Math.min(area.width - space[8], 420) : Math.round(limit * 1.1);
  const fieldTop = searching ? space[2] : area.height / 2 - FIELD_HEIGHT / 2;
  const popupTop = fieldTop + FIELD_HEIGHT + space[2];
  // Les réponses s'arrêtent au-dessus du clavier (ou au bas de la page).
  const visibleBottom = keyboard > 0 ? windowHeight - keyboard - area.top : area.height;
  const popupMax = Math.max(120, visibleBottom - popupTop - space[3]);
  const onArea = (event: LayoutChangeEvent) => {
    const { width: w, height: h, y } = event.nativeEvent.layout;
    setArea({ width: w, height: h, top: y });
  };
  const centerY = root > 0 && area.height > 0 ? (area.top + area.height / 2) / root : 0.45;
  // Les roches du bas : jamais plus hautes qu'un cinquième de l'écran ; plus larges, on les répète en miroir.
  const avantWidth = Math.min(width * 1.3, (windowHeight * 0.2) / AVANT_RATIO);

  const searchBox = (
    <View
      style={[
        styles.search,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          shadowColor: '#1F1A17',
          width: searchWidth,
          left: (area.width - searchWidth) / 2,
          top: fieldTop,
        },
      ]}>
      <ChercherIcon size={22} color={colors.text} />
      <TextInput
        ref={field}
        value={input}
        onChangeText={setInput}
        onFocus={() => {
          LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
          setTyping(true);
        }}
        onBlur={() => {
          if (input.trim().length === 0) {
            LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
            setTyping(false);
          }
        }}
        placeholder={searching ? fr.discover.searchPlaceholder : fr.discover.searchShort}
        placeholderTextColor={colors.textMuted}
        accessibilityLabel={fr.discover.searchLabel}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        maxLength={60}
        style={[styles.input, { color: colors.text }]}
      />
      {searching ? (
        <Pressable
          onPress={stopSearching}
          accessibilityRole="button"
          accessibilityLabel={fr.discover.cancelSearch}
          hitSlop={10}
          style={styles.close}>
          <Text variant="bodyStrong" tone="accent">
            {fr.discover.cancelSearch}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );

  const popup = (
    <View
      style={[
        styles.popup,
        styles.card,
        {
          top: popupTop,
          width: searchWidth,
          left: (area.width - searchWidth) / 2,
          maxHeight: popupMax,
          backgroundColor: colors.surface,
          borderColor: colors.border,
          shadowColor: '#1F1A17',
        },
      ]}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.popupContent}>
        {!search.active ? (
          (outgoing.data?.length ?? 0) > 0 ? (
            <>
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
            </>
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
          results.map((person) => (
            <Found key={person.id} person={person} onOpen={() => openPerson(person.id)} />
          ))
        )}
      </ScrollView>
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
              }}
            />
          ) : null}
          {searching ? (
            <Pressable
              onPress={stopSearching}
              accessible={false}
              style={[StyleSheet.absoluteFill, { backgroundColor: `${colors.background}99` }]}
            />
          ) : null}
          {area.width > 0 ? searchBox : null}
          {searching && area.width > 0 ? popup : null}
        </View>

        {/* Les roches de l'entrée de la grotte, sous les trois façons d'ajouter quelqu'un. */}
        <MirrorTiles
          source={dark ? images.avantNuit : images.avant}
          tileWidth={avantWidth}
          tileHeight={avantWidth * AVANT_RATIO}
          width={width}
          style={styles.avant}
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
          <Way icon={LienIcon} title={fr.discover.linkTitle} onPress={() => void shareLink()} />
          <Way icon={QrIcon} title={fr.discover.qrTitle} onPress={() => router.push('/inviter')} />
          <Way
            value={count}
            title={fr.discover.tribeTitle}
            label={`${fr.discover.tribeTitle}. ${fr.tribe.count(count, max)}`}
            onPress={() => router.push('/ma-tribu')}
          />
        </View>
        <ErrorText message={shareFailed ? fr.invite.failed : null} />
      </View>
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
  count: { fontSize: 26, lineHeight: 30 },
  search: {
    position: 'absolute',
    height: FIELD_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    paddingHorizontal: space[4],
    borderRadius: radius.pill,
    borderWidth: 1,
    shadowOpacity: 0.16,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  input: { flex: 1, minWidth: 0, minHeight: touchTarget, fontFamily: fonts.body, fontSize: fontSize.lg },
  close: { minHeight: touchTarget, justifyContent: 'center' },
  popup: {
    position: 'absolute',
    shadowOpacity: 0.2,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  popupContent: { paddingVertical: space[1] },
  foundRow: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  pill: { borderRadius: radius.pill, paddingHorizontal: space[3], paddingVertical: space[2] },
  note: { paddingTop: space[4] },
  avant: { position: 'absolute', bottom: -space[6], left: 0 },
  ways: {
    flexDirection: 'row',
    gap: space[2],
    paddingHorizontal: space[4],
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
  },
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
