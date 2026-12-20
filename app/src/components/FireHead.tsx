import type { ComponentType, ReactNode } from 'react';
import { useState } from 'react';
import { Pressable, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import { tokens } from '@/brand/generated/tokens';
import { Braises } from '@/features/auth/grotte/Braises';
import { useStatusCorner } from '@/lib/status-corner';
import { fonts, radius, space } from '@/theme';

import { Avatar } from './Avatar';
import { GRID_SIDE } from './PostGrid';
import { Text } from './Text';

/**
 * Le haut d'un profil, choisi par JC le 20 déc. : la bannière « Autour du feu » pleine hauteur depuis
 * le haut de l'écran, le cercle de la tribu autour de la photo (un point allumé par membre), puis
 * des filtres rapides en icônes. Toujours sombre, en clair comme en sombre : c'est la nuit au feu.
 */
const AVATAR = 78;
const RING = 3;
const DOTS = 24;
const ORBIT = AVATAR / 2 + 13;
const CIRCLE = Math.ceil(ORBIT * 2 + 14);
export const FIRE_ROUND = 40;
/** Au-delà, c'est un grand écran (Duo déplié, tablette) : les filtres ne s'étirent plus. */
const WIDE = 600;
const FILTERS_MAX = 520;

const NIGHT = '#14110F';
const EMBER = '#E8875A';
const CREAM = tokens.color.dark.text;
const MUTED = '#C9B9A5';
const INK = '#1F1A17';

type IconProps = { size?: number; color: string };

/** Les publications, toutes : une petite grille. */
export function GrilleIcon({ size = 24, color }: IconProps) {
  return (
    <Svg viewBox="0 0 64 64" width={size} height={size} fill="none" accessible={false}>
      <Path
        d="M10 10 H28 V28 H10 Z M36 10 H54 V28 H36 Z M10 36 H28 V54 H10 Z M36 36 H54 V54 H36 Z"
        stroke={color}
        strokeWidth={5.5}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** Ma tribu : des personnes en cercle, comme le cercle autour de la photo (JC, 20 déc.). */
export function CercleIcon({ size = 24, color }: IconProps) {
  const heads = Array.from({ length: 6 }, (_, i) => {
    const angle = -Math.PI / 2 + (i * Math.PI) / 3;
    return { x: 32 + 21 * Math.cos(angle), y: 32 + 21 * Math.sin(angle) };
  });
  return (
    <Svg viewBox="0 0 64 64" width={size} height={size} fill="none" accessible={false}>
      <Circle cx={32} cy={32} r={21} stroke={color} strokeWidth={3} opacity={0.45} />
      {heads.map((head, i) => (
        <Circle key={i} cx={head.x} cy={head.y} r={7} fill={i === 0 ? EMBER : color} />
      ))}
    </Svg>
  );
}

/** Les textes : un paragraphe, sans le crayon d'« Écrire ». */
export function ParagrapheIcon({ size = 24, color }: IconProps) {
  return (
    <Svg viewBox="0 0 64 64" width={size} height={size} fill="none" accessible={false}>
      <Path
        d="M10 14 H54 M10 26 H54 M10 38 H54 M10 50 H36"
        stroke={color}
        strokeWidth={6}
        strokeLinecap="round"
      />
    </Svg>
  );
}

function Pencil({ color }: { color: string }) {
  return (
    <Svg width={12} height={12} viewBox="0 0 24 24" fill="none" accessible={false}>
      <Path d="M4 20 L5 15 L16 4 L20 8 L9 19 Z" stroke={color} strokeWidth={2.8} strokeLinejoin="round" />
    </Svg>
  );
}

/** La nuit, la lueur du feu en bas à gauche. */
/**
 * La nuit, la lueur du feu en bas à gauche. La lueur est un cercle en points (pas en pourcentage
 * de la bannière) : sur un grand écran (Duo déplié, tablette), elle garde sa forme au lieu de
 * s'étirer en bande.
 */
export function Night({ width, height }: { width: number; height: number }) {
  const glow = Math.min(420, Math.max(240, width * 0.6));
  return (
    <Svg style={StyleSheet.absoluteFill} width={width} height={height} accessible={false}>
      <Defs>
        <LinearGradient id="nuit" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#14110F" />
          <Stop offset="0.6" stopColor="#1F1A17" />
          <Stop offset="1" stopColor="#2A1D16" />
        </LinearGradient>
        <RadialGradient
          id="lueur"
          gradientUnits="userSpaceOnUse"
          cx={Math.min(width * 0.18, 120)}
          cy={height}
          r={glow}>
          <Stop offset="0" stopColor={EMBER} stopOpacity={0.42} />
          <Stop offset="1" stopColor={EMBER} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Rect x="0" y="0" width={width} height={height} fill="url(#nuit)" />
      <Rect x="0" y="0" width={width} height={height} fill="url(#lueur)" />
    </Svg>
  );
}

/** La photo au centre, la tribu autour : un point allumé par membre. */
function TribeCircle({
  avatarUri,
  name,
  members,
  label,
  editable,
}: {
  avatarUri?: string | null;
  name: string;
  members: number;
  label: string;
  editable: boolean;
}) {
  const lit = Math.min(DOTS, members);
  const dots = Array.from({ length: DOTS }, (_, i) => {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / DOTS;
    return {
      x: CIRCLE / 2 + ORBIT * Math.cos(angle),
      y: CIRCLE / 2 + ORBIT * Math.sin(angle),
      on: i < lit,
    };
  });
  const offset = (CIRCLE - AVATAR - RING * 2) / 2;
  return (
    <View style={styles.circle} accessible accessibilityLabel={label}>
      <Svg width={CIRCLE} height={CIRCLE} style={StyleSheet.absoluteFill} accessible={false}>
        {dots.map((dot, i) =>
          dot.on ? <Circle key={i} cx={dot.x} cy={dot.y} r={7} fill={EMBER} opacity={0.25} /> : null,
        )}
        {dots.map((dot, i) => (
          <Circle
            key={`p${i}`}
            cx={dot.x}
            cy={dot.y}
            r={dot.on ? 4.2 : 2.3}
            fill={dot.on ? EMBER : 'rgba(246,239,227,0.22)'}
          />
        ))}
      </Svg>
      <View style={[styles.ring, { left: offset, top: offset }]}>
        <Avatar uri={avatarUri} name={name} size={AVATAR} />
      </View>
      {editable ? (
        <View style={[styles.pencil, { left: offset + AVATAR - 20, top: offset + AVATAR - 20 }]}>
          <Pencil color={INK} />
        </View>
      ) : null}
    </View>
  );
}

export type FireFilter<K extends string> = {
  key: K;
  icon: ComponentType<IconProps>;
  count: number;
  /** Lu à voix haute : « Photos, 2 ». */
  label: string;
  /** Un point ocre : des demandes attendent. */
  dot?: boolean;
  /** Un trait fin le sépare des suivants (Ma tribu | les publications). */
  apart?: boolean;
};

type FireHeadProps<K extends string> = {
  name: string;
  username: string;
  bio?: string | null;
  avatarUri?: string | null;
  members: number;
  membersLabel: string;
  /** Mon profil : toucher la photo ouvre Modifier. */
  onEditAvatar?: () => void;
  editLabel?: string;
  /** Un bouton rond en haut à gauche (Retour sur le profil d'un autre). */
  left?: ReactNode;
  /** Un bouton rond en haut à droite (Réglages, ou « ⋯ »). */
  right?: ReactNode;
  filters?: FireFilter<K>[];
  active?: K;
  onFilter?: (key: K) => void;
};

/** Un bouton rond clair sur la nuit. */
export function FireButton({
  label,
  onPress,
  children,
}: {
  label: string;
  onPress: () => void;
  children: ReactNode;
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

export function FireHead<K extends string>({
  name,
  username,
  bio,
  avatarUri,
  members,
  membersLabel,
  onEditAvatar,
  editLabel,
  left,
  right,
  filters,
  active,
  onFilter,
}: FireHeadProps<K>) {
  const insets = useSafeAreaInsets();
  const corner = useStatusCorner();
  const reduceMotion = useReducedMotion();
  const [size, setSize] = useState({ width: 0, height: 0 });
  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    if (width !== size.width || height !== size.height) setSize({ width, height });
  };

  const top = insets.top + space[2];
  const wide = size.width >= WIDE;
  // Les boutons (Retour, Réglages, « ⋯ ») ont leur propre rangée au-dessus de la photo : le nom
  // garde toute sa largeur, et sur le Duo les filtres passent sous la pastille de l'heure
  // (JC, 20 déc. : mon profil doit avoir l'espacement du profil d'un ami).
  const ownRow = left !== undefined || right !== undefined;
  const rowTop = top + (ownRow ? FIRE_ROUND + space[1] : 0);
  // Sur l'iPhone Duo, l'heure occupe le coin en haut à droite : rien ne passe dessous.
  const cornerRight = (y: number) => (y < corner.height ? corner.width : 0);
  const buttonRight = space[3] + cornerRight(top);
  const textRight =
    space[3] + cornerRight(rowTop) + (right !== undefined && !ownRow ? FIRE_ROUND + space[2] : 0);

  const circle = (
    <TribeCircle
      avatarUri={avatarUri}
      name={name}
      members={members}
      label={membersLabel}
      editable={onEditAvatar !== undefined}
    />
  );

  return (
    <View style={styles.banner} onLayout={onLayout}>
      {size.width > 0 ? <Night width={size.width} height={size.height} /> : null}
      {size.width > 0 ? (
        // Sur un téléphone, les braises montent du feu en bas à gauche ; sur un grand écran,
        // elles se répartissent sur toute la bannière pour garder la même densité.
        <Braises
          x={wide ? size.width / 2 : size.width * 0.2}
          y={size.height}
          largeur={Math.round(wide ? size.width * 0.9 : size.width * 0.35)}
          nombre={wide ? Math.min(30, Math.round(size.width / 30)) : 12}
          montee={Math.round(size.height * 0.85)}
          arret={reduceMotion}
        />
      ) : null}

      <View style={[styles.row, { paddingTop: rowTop }]}>
        {onEditAvatar ? (
          <Pressable onPress={onEditAvatar} accessibilityRole="button" accessibilityLabel={editLabel}>
            {circle}
          </Pressable>
        ) : (
          circle
        )}
        <View style={[styles.words, { paddingRight: textRight }]}>
          <Text
            accessibilityRole="header"
            numberOfLines={2}
            adjustsFontSizeToFit
            minimumFontScale={0.8}
            style={styles.name}>
            {name}
          </Text>
          <Text numberOfLines={1} style={styles.username}>
            @{username}
          </Text>
          {bio ? (
            <Text numberOfLines={2} style={styles.bio}>
              {bio}
            </Text>
          ) : null}
        </View>
      </View>

      {filters && filters.length > 0 ? (
        <View
          accessibilityRole="tablist"
          style={[
            styles.filters,
            { marginTop: Math.max(0, corner.height - rowTop - CIRCLE) },
            wide && { maxWidth: FILTERS_MAX + space[3] * 2 },
          ]}>
          {filters.map((filter) => {
            const on = filter.key === active;
            const Icon = filter.icon;
            const color = on ? INK : CREAM;
            return (
              <View key={filter.key} style={styles.filterSlot}>
                <Pressable
                  onPress={() => onFilter?.(filter.key)}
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
                  <Text style={[styles.count, { color }]}>{filter.count}</Text>
                  {filter.dot ? <View style={styles.dot} /> : null}
                </Pressable>
                {filter.apart ? <View style={styles.apart} /> : null}
              </View>
            );
          })}
        </View>
      ) : (
        <View style={{ height: space[4] }} />
      )}

      {left !== undefined ? <View style={[styles.button, { top, left: space[3] }]}>{left}</View> : null}
      {right !== undefined ? <View style={[styles.button, { top, right: buttonRight }]}>{right}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    marginHorizontal: -GRID_SIDE,
    marginBottom: space[3],
    backgroundColor: NIGHT,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
    overflow: 'hidden',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[2], paddingLeft: space[2] },
  circle: { width: CIRCLE, height: CIRCLE },
  ring: { position: 'absolute', borderWidth: RING, borderColor: INK, borderRadius: AVATAR },
  pencil: {
    position: 'absolute',
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2.5,
    borderColor: INK,
    backgroundColor: CREAM,
    alignItems: 'center',
    justifyContent: 'center',
  },
  words: { flex: 1, gap: 2 },
  name: { fontFamily: fonts.headingHeavy, fontSize: 21, lineHeight: 25, color: CREAM },
  username: { fontSize: 14, lineHeight: 19, color: MUTED },
  bio: { fontSize: 15, lineHeight: 20, color: CREAM, marginTop: 2 },
  filters: {
    flexDirection: 'row',
    gap: space[2],
    paddingHorizontal: space[3],
    paddingTop: space[2],
    paddingBottom: space[3],
  },
  filterSlot: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space[2] },
  chip: {
    flex: 1,
    height: 38,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: radius.pill,
  },
  chipOn: { backgroundColor: CREAM },
  chipOff: {
    backgroundColor: 'rgba(246,239,227,0.09)',
    borderWidth: 1,
    borderColor: 'rgba(246,239,227,0.16)',
  },
  count: { fontFamily: fonts.bodySemibold, fontSize: 14, lineHeight: 18 },
  dot: {
    position: 'absolute',
    top: 5,
    right: 8,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: EMBER,
  },
  apart: { width: 1, height: 22, backgroundColor: 'rgba(246,239,227,0.25)' },
  button: { position: 'absolute' },
  round: {
    width: FIRE_ROUND,
    height: FIRE_ROUND,
    borderRadius: FIRE_ROUND / 2,
    backgroundColor: 'rgba(246,239,227,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
