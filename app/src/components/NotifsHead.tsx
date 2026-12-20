import { useIsFocused } from 'expo-router';
import { useEffect, useMemo, useState, type ComponentType } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, G, Path } from 'react-native-svg';

import { tokens } from '@/brand/generated/tokens';
import { Braises } from '@/features/auth/grotte/Braises';
import { useAvatarUrl } from '@/features/profile/hooks';
import { useStatusCorner } from '@/lib/status-corner';
import { fonts, radius, space } from '@/theme';

import { Avatar } from './Avatar';
import { Night } from './FireHead';
import { Text } from './Text';

/**
 * Le haut de l'onglet Notifications, choisi par JC le 20 déc. (option A) : la même nuit au feu que
 * le haut d'un profil, les filtres en icônes avec leur nombre, et « Tu as tout vu » juste dessous,
 * avec les visages de ceux qui ont pensé à moi aujourd'hui. Toujours sombre, en clair comme en
 * sombre. Les petits cœurs ne montent qu'à l'ouverture de l'onglet, puis s'effacent.
 */
const EMBER = '#E8875A';
const CREAM = tokens.color.dark.text;
const MUTED = '#C9B9A5';
const INK = '#1F1A17';
/** Au-delà, c'est un grand écran (Duo déplié, tablette) : les filtres gardent leur nom. */
const WIDE = 600;
const FILTERS_MAX = 640;
const FACES = 4;
const FACE = 20;

type IconProps = { size?: number; color: string };

export type NotifsFilter<K extends string> = {
  key: K;
  icon: ComponentType<IconProps>;
  /** Le nom du filtre, lu à voix haute et écrit sur un grand écran. */
  name: string;
  /** Rien quand c'est 0 (ou pour « Tout »). */
  count?: number;
  label: string;
};

type Face = { id: string; name: string; avatarPath?: string | null };

type Props<K extends string> = {
  title: string;
  filters?: NotifsFilter<K>[];
  active: K;
  onFilter: (key: K) => void;
  /** « Tu as tout vu » : affiché quand il n'y a plus rien de nouveau. */
  caughtUp?: string;
  /** Les visages de ceux qui ont pensé à moi aujourd'hui, et la phrase qui va avec. */
  faces?: Face[];
  thought?: string;
};

/** Tout : trois lignes, une braise devant chacune. */
export function ToutIcon({ size = 24, color }: IconProps) {
  return (
    <Svg viewBox="0 0 64 64" width={size} height={size} fill="none" accessible={false}>
      {[18, 32, 46].map((y) => (
        <Path key={y} d={`M10 ${y} a3.5 3.5 0 1 0 7 0 a3.5 3.5 0 1 0 -7 0 Z`} fill={EMBER} />
      ))}
      <Path d="M25 18 H53 M25 32 H53 M25 46 H53" stroke={color} strokeWidth={5.5} strokeLinecap="round" />
    </Svg>
  );
}

/**
 * Demandes : le T humain dans le cercle de la tribu, un + en pastille sur le bord (idée de JC,
 * 20 déc.). Le + collé à côté du T, sans cercle, ne se lisait pas en petit.
 */
export function DemandeIcon({ size = 24, color }: IconProps) {
  return (
    <Svg viewBox="0 0 64 64" width={size} height={size} fill="none" accessible={false}>
      <Circle cx={29} cy={35} r={23} stroke={color} strokeWidth={4.5} />
      <G transform="translate(29 39)">
        <Circle cx={0} cy={-17} r={4.8} fill={EMBER} />
        <Path
          d="M-11.5 -6 C-4 -8 4 -8 11.5 -6 M0 -6 L0 12"
          stroke={color}
          strokeWidth={5.2}
          strokeLinecap="round"
        />
      </G>
      <Circle cx={50} cy={14} r={11} fill={EMBER} />
      <Path d="M50 8.5 L50 19.5 M44.5 14 L55.5 14" stroke={INK} strokeWidth={3.8} strokeLinecap="round" />
    </Svg>
  );
}

function Check() {
  return (
    <Svg width={12} height={12} viewBox="0 0 64 64" fill="none" accessible={false}>
      <Path
        d="M14 34 L27 46 L51 19"
        stroke={EMBER}
        strokeWidth={8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

const HEART = 'M32 53 C32 53 9 41 7 26 C5 14 22 7 32 20 C42 7 59 14 57 26 C55 41 32 53 32 53 Z';
const HEARTS = [
  { left: 0, size: 16, delay: 0, rise: 22 },
  { left: 20, size: 12, delay: 260, rise: 28 },
  { left: 36, size: 10, delay: 520, rise: 20 },
];

/** Trois petits cœurs qui montent à l'ouverture de l'onglet, puis s'effacent. Une fois. */
export function HeartsOnce() {
  const focused = useIsFocused();
  const reduceMotion = useReducedMotion();
  const values = useMemo(() => HEARTS.map(() => new Animated.Value(0)), []);

  useEffect(() => {
    if (!focused || reduceMotion) return;
    values.forEach((value) => value.setValue(0));
    const run = Animated.parallel(
      values.map((value, i) =>
        Animated.sequence([
          Animated.delay(HEARTS[i]!.delay),
          Animated.timing(value, {
            toValue: 1,
            duration: 1600,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
        ]),
      ),
    );
    run.start();
    return () => run.stop();
  }, [focused, reduceMotion, values]);

  if (reduceMotion) return null;
  return (
    <View style={styles.hearts} pointerEvents="none" accessible={false} testID="notifs-hearts">
      {HEARTS.map((heart, i) => {
        const value = values[i]!;
        return (
          <Animated.View
            key={i}
            style={{
              position: 'absolute',
              left: heart.left,
              bottom: 4,
              opacity: value.interpolate({ inputRange: [0, 0.15, 0.6, 1], outputRange: [0, 1, 0.8, 0] }),
              transform: [
                { translateY: value.interpolate({ inputRange: [0, 1], outputRange: [0, -heart.rise] }) },
                { scale: value.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0.4, 1, 0.9] }) },
              ],
            }}>
            <Svg width={heart.size} height={heart.size} viewBox="0 0 64 64" accessible={false}>
              <Path d={HEART} fill={EMBER} />
            </Svg>
          </Animated.View>
        );
      })}
    </View>
  );
}

function FaceAvatar({ face }: { face: Face }) {
  const avatar = useAvatarUrl(face.avatarPath ?? null);
  return <Avatar uri={avatar.data} name={face.name} size={FACE - 3} />;
}

export function NotifsHead<K extends string>({
  title,
  filters,
  active,
  onFilter,
  caughtUp,
  faces = [],
  thought,
}: Props<K>) {
  const insets = useSafeAreaInsets();
  const corner = useStatusCorner();
  const reduceMotion = useReducedMotion();
  const [size, setSize] = useState({ width: 0, height: 0 });
  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    if (width !== size.width || height !== size.height) setSize({ width, height });
  };

  const duo = corner.height > 0;
  const wide = size.width >= WIDE;
  // Téléphone ordinaire : sous l'heure et la caméra. Duo : le titre à gauche de la pastille de
  // l'heure, à environ 32 points du haut, et les filtres passent sous la pastille.
  const top = duo ? space[6] : insets.top + space[2];
  // Sur le Duo, filtres et « Tu as tout vu » restent à gauche de la pastille, sous le titre :
  // l'en-tête finit à peu près où finit la pastille, sans espace vide.
  const right = space[5] + corner.width;
  const shown = faces.slice(0, FACES);
  const showLine = Boolean(caughtUp) || shown.length > 0;

  return (
    <View style={[styles.banner, duo && { minHeight: corner.height + space[2] }]} onLayout={onLayout}>
      {size.width > 0 ? <Night width={size.width} height={size.height} /> : null}
      {size.width > 0 ? (
        <Braises
          x={wide ? size.width / 2 : size.width * 0.2}
          y={size.height}
          largeur={Math.round(wide ? size.width * 0.9 : size.width * 0.35)}
          nombre={wide ? Math.min(30, Math.round(size.width / 30)) : 10}
          montee={Math.round(size.height * 0.85)}
          arret={reduceMotion}
        />
      ) : null}

      <View style={[styles.titleRow, { paddingTop: top, paddingRight: right }]}>
        <Text accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
        <HeartsOnce />
      </View>

      {filters && filters.length > 0 ? (
        <View
          accessibilityRole="tablist"
          style={[styles.filters, { paddingRight: right }, wide && { maxWidth: FILTERS_MAX + space[5] * 2 }]}>
          {filters.map((filter) => {
            const on = filter.key === active;
            const Icon = filter.icon;
            const color = on ? INK : CREAM;
            return (
              <Pressable
                key={filter.key}
                onPress={() => onFilter(filter.key)}
                accessibilityRole="tab"
                accessibilityLabel={filter.label}
                accessibilityState={{ selected: on }}
                hitSlop={{ top: 6, bottom: 6 }}
                style={({ pressed }) => [
                  styles.chip,
                  on ? styles.chipOn : styles.chipOff,
                  { opacity: pressed ? 0.8 : 1 },
                ]}>
                <Icon size={20} color={color} />
                {filter.count ? <Text style={[styles.count, { color }]}>{filter.count}</Text> : null}
                {wide ? (
                  <Text numberOfLines={1} style={[styles.name, { color }]}>
                    {filter.name}
                  </Text>
                ) : null}
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {showLine ? (
        <View
          style={[styles.line, { paddingRight: right }, wide && { maxWidth: FILTERS_MAX + space[5] * 2 }]}>
          {caughtUp ? (
            <View style={styles.seen} accessible accessibilityLabel={caughtUp}>
              <View style={styles.check}>
                <Check />
              </View>
              <Text variant="display" style={styles.seenText}>
                {caughtUp}
              </Text>
            </View>
          ) : null}
          <View style={styles.rule} />
          {shown.length > 0 ? (
            <View style={styles.thought} accessible accessibilityLabel={thought}>
              <View style={{ width: FACE + (shown.length - 1) * 13, height: FACE }}>
                {shown.map((face, index) => (
                  <View key={face.id} style={[styles.face, { left: index * 13, zIndex: FACES - index }]}>
                    <FaceAvatar face={face} />
                  </View>
                ))}
              </View>
              <Text numberOfLines={1} style={styles.thoughtText}>
                {thought}
              </Text>
            </View>
          ) : null}
        </View>
      ) : (
        <View style={{ height: space[3] }} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    marginHorizontal: -space[5],
    backgroundColor: '#14110F',
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
    overflow: 'hidden',
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: space[2], paddingLeft: space[5] },
  title: { fontFamily: fonts.headingHeavy, fontSize: 30, lineHeight: 40, color: CREAM },
  hearts: { width: 52, height: 40 },
  filters: { flexDirection: 'row', gap: space[2], paddingLeft: space[5], marginTop: space[3] },
  chip: {
    flex: 1,
    height: 38,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: space[2],
    borderRadius: radius.pill,
  },
  chipOn: { backgroundColor: CREAM },
  chipOff: {
    backgroundColor: 'rgba(246,239,227,0.09)',
    borderWidth: 1,
    borderColor: 'rgba(246,239,227,0.16)',
  },
  count: { fontFamily: fonts.bodySemibold, fontSize: 14, lineHeight: 18 },
  name: { fontFamily: fonts.bodySemibold, fontSize: 13, lineHeight: 18, flexShrink: 1 },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    paddingLeft: space[5],
    paddingTop: space[3],
    paddingBottom: space[4],
  },
  seen: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  check: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(232,135,90,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  seenText: { fontSize: 19, lineHeight: 22, color: CREAM },
  rule: { flex: 1, height: 1, backgroundColor: 'rgba(246,239,227,0.18)' },
  thought: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 },
  face: {
    position: 'absolute',
    top: 0,
    borderWidth: 1.5,
    borderColor: INK,
    borderRadius: FACE,
  },
  thoughtText: { fontSize: 12.5, lineHeight: 16, color: MUTED, flexShrink: 1 },
});
