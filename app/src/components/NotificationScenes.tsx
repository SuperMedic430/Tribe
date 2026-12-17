import { useIsFocused } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Easing, interpolate, useReducedMotion } from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { fr } from '@/i18n/fr';
import { pigments, useTheme } from '@/theme';

import { Fading, Layer, SCENE_MS, useLoop, type Palette, type SceneProps } from './HomeScenes';

// Les petites scènes peintes à droite du titre des Notifications, dans le même esprit que l'accueil :
// ce qui arrive dans une tribu (des cœurs, un câlin, une conversation, quelqu'un qui arrive).
export const NOTIFICATION_SCENES = ['coeurs', 'calin', 'parole', 'arrivee'] as const;
export type NotificationSceneName = (typeof NOTIFICATION_SCENES)[number];

const HEART = 'M0 4 C-7 -1 -6 -7 -2.6 -7 C-1.2 -7 0 -6 0 -4.6 C0 -6 1.2 -7 2.6 -7 C6 -7 7 -1 0 4 Z';

/** Une personne peinte : la tête, puis le corps, comme sur la paroi de l'accueil. */
function Person({ color, flip = false, arm }: { color: string; flip?: boolean; arm?: string }) {
  return (
    <Svg width={24} height={32} viewBox="-12 -24 24 32" style={{ transform: [{ scaleX: flip ? -1 : 1 }] }}>
      <Circle cx={0} cy={-17} r={4.2} fill={color} />
      <Path d="M-7 6 C-8 -3 -6 -11 0 -11 C6 -11 8 -3 7 6 Z" fill={color} />
      {arm ? <Path d={arm} stroke={color} strokeWidth={3} strokeLinecap="round" fill="none" /> : null}
    </Svg>
  );
}

function Heart({ color, size }: { color: string; size: number }) {
  return (
    <Svg width={size} height={size} viewBox="-8 -8 16 13">
      <Path d={HEART} fill={color} />
    </Svg>
  );
}

/** Un cœur qui monte en se balançant, puis s'efface. */
function RisingHeart({
  left,
  bottom,
  size,
  color,
  delay,
  still,
  sway,
}: {
  left: number;
  bottom: number;
  size: number;
  color: string;
  delay: number;
  still: boolean;
  sway: number;
}) {
  const rise = useLoop(3200, still, delay, Easing.out(Easing.quad));
  return (
    <Layer
      left={left}
      top={bottom - size}
      width={size}
      height={size}
      progress={rise}
      animate={(p) => {
        'worklet';
        return {
          opacity: still ? 0.9 : interpolate(p, [0, 0.15, 0.75, 1], [0, 1, 0.8, 0]),
          transform: [
            { translateY: still ? -10 : -p * 30 },
            { translateX: still ? 0 : Math.sin(p * Math.PI * 2) * sway },
            { scale: still ? 1 : interpolate(p, [0, 0.2, 1], [0.6, 1, 0.9]) },
          ],
        };
      }}>
      <Heart color={color} size={size} />
    </Layer>
  );
}

function Coeurs({ width, height, palette, still }: SceneProps) {
  const hearts = [
    { x: width - 40, s: 16, d: 0, w: 4, c: palette.ink },
    { x: width - 72, s: 12, d: 700, w: -3, c: palette.ink2 },
    { x: width - 104, s: 18, d: 1400, w: 5, c: palette.ink },
    { x: width - 136, s: 11, d: 2100, w: -4, c: palette.ink2 },
    { x: width - 60, s: 10, d: 2600, w: 3, c: palette.ink2 },
  ];
  return (
    <>
      {hearts.map((heart, index) => (
        <RisingHeart
          key={index}
          left={heart.x}
          bottom={height - 4}
          size={heart.s}
          color={heart.c}
          delay={heart.d}
          still={still}
          sway={heart.w}
        />
      ))}
    </>
  );
}

function Calin({ width, height, palette, still }: SceneProps) {
  // Deux personnes se rapprochent, se serrent, et un cœur apparaît au-dessus d'elles.
  const hug = useLoop(3000, still, 0, Easing.inOut(Easing.sin));
  const cx = width - 70;
  const top = height / 2 - 14;
  return (
    <>
      <Layer
        left={cx - 26}
        top={top}
        width={24}
        height={32}
        progress={hug}
        animate={(p) => {
          'worklet';
          return { transform: [{ translateX: still ? 6 : Math.sin(p * Math.PI) * 6 }] };
        }}>
        <Person color={palette.line} arm="M3 -7 C8 -9 11 -6 12 -3" />
      </Layer>
      <Layer
        left={cx + 2}
        top={top}
        width={24}
        height={32}
        progress={hug}
        animate={(p) => {
          'worklet';
          return { transform: [{ translateX: still ? -6 : -Math.sin(p * Math.PI) * 6 }] };
        }}>
        <Person color={palette.line} flip arm="M3 -7 C8 -9 11 -6 12 -3" />
      </Layer>
      <Layer
        left={cx - 7}
        top={top - 14}
        width={14}
        height={14}
        progress={hug}
        animate={(p) => {
          'worklet';
          return {
            opacity: still ? 1 : interpolate(p, [0, 0.35, 0.5, 0.75, 1], [0, 0, 1, 1, 0]),
            transform: [{ scale: still ? 1 : interpolate(p, [0.35, 0.5, 1], [0.4, 1.15, 1], 'clamp') }],
          };
        }}>
        <Heart color={palette.ink} size={14} />
      </Layer>
    </>
  );
}

/** Un des trois points d'une bulle de conversation, qui s'allume à son tour. */
function Dot({ x, color, delay, still }: { x: number; color: string; delay: number; still: boolean }) {
  const blink = useLoop(1200, still, delay);
  return (
    <Layer
      left={x}
      top={0}
      width={5}
      height={5}
      progress={blink}
      animate={(p) => {
        'worklet';
        return {
          opacity: still ? 1 : interpolate(p, [0, 0.2, 0.5, 1], [0.3, 1, 0.3, 0.3]),
          transform: [{ translateY: still ? 0 : interpolate(p, [0, 0.2, 0.5], [0, -2, 0], 'clamp') }],
        };
      }}>
      <Svg width={5} height={5}>
        <Circle cx={2.5} cy={2.5} r={2.5} fill={color} />
      </Svg>
    </Layer>
  );
}

function Parole({ width, height, palette, still }: SceneProps) {
  // Quelqu'un écrit un commentaire : sa bulle se remplit de points, une autre lui répond.
  const cx = width - 96;
  const top = height / 2 - 12;
  return (
    <>
      <View pointerEvents="none" style={[styles.abs, { left: cx - 12, top }]}>
        <Person color={palette.line} arm="M3 -7 L10 -11" />
      </View>
      <View pointerEvents="none" style={[styles.abs, { left: cx + 10, top: top - 12 }]}>
        <Svg width={34} height={20} viewBox="0 0 34 20">
          <Path
            d="M4 1 H30 C32 1 33 2 33 4 V12 C33 14 32 15 30 15 H11 L6 19 L7 15 H4 C2 15 1 14 1 12 V4 C1 2 2 1 4 1 Z"
            fill={palette.background}
            stroke={palette.ink2}
            strokeWidth={1.6}
          />
        </Svg>
        <View style={[styles.abs, { left: 7, top: 6, width: 22, height: 5 }]}>
          <Dot x={0} color={palette.ink} delay={0} still={still} />
          <Dot x={8} color={palette.ink} delay={200} still={still} />
          <Dot x={16} color={palette.ink} delay={400} still={still} />
        </View>
      </View>
      <View pointerEvents="none" style={[styles.abs, { left: width - 40, top }]}>
        <Person color={palette.ink2} flip />
      </View>
    </>
  );
}

function Arrivee({ width, height, palette, still }: SceneProps) {
  // Une personne arrive de la droite et rejoint deux autres autour du feu de la tribu.
  const walk = useLoop(SCENE_MS, still, 0, Easing.out(Easing.quad));
  const step = useLoop(500, still, 0, Easing.inOut(Easing.sin));
  const top = height / 2 - 14;
  const home = width - 128;
  return (
    <>
      <View pointerEvents="none" style={[styles.abs, { left: home - 30, top }]}>
        <Person color={palette.line} />
      </View>
      <View pointerEvents="none" style={[styles.abs, { left: home, top }]}>
        <Person color={palette.line} flip />
      </View>
      <Layer
        left={home + 30}
        top={top}
        width={24}
        height={32}
        progress={walk}
        animate={(p) => {
          'worklet';
          return { transform: [{ translateX: still ? 0 : interpolate(p, [0, 0.5, 1], [96, 0, 0]) }] };
        }}>
        <Layer
          left={0}
          top={0}
          width={24}
          height={32}
          progress={step}
          animate={(p) => {
            'worklet';
            return { transform: [{ translateY: still ? 0 : -Math.abs(Math.sin(p * Math.PI)) * 2 }] };
          }}>
          <Person color={palette.ink} flip arm="M3 -7 L11 -13" />
        </Layer>
      </Layer>
    </>
  );
}

const COMPONENTS: Record<NotificationSceneName, (props: SceneProps) => ReactNode> = {
  coeurs: Coeurs,
  calin: Calin,
  parole: Parole,
  arrivee: Arrivee,
};

type NotificationScenesProps = { width: number; height: number };

/**
 * Les scènes des Notifications, à droite du titre : cœurs, câlin, conversation, arrivée. Elles
 * s'enchaînent seules, s'arrêtent quand l'onglet n'est pas à l'écran, et restent immobiles (des
 * cœurs) si la personne réduit les animations.
 */
export function NotificationScenes({ width, height }: NotificationScenesProps) {
  const { colors, scheme } = useTheme();
  const reduceMotion = useReducedMotion();
  const focused = useIsFocused();
  const [index, setIndex] = useState(0);
  const still = reduceMotion || !focused;

  useEffect(() => {
    if (still) return;
    const timer = setTimeout(
      () => setIndex((current) => (current + 1) % NOTIFICATION_SCENES.length),
      SCENE_MS,
    );
    return () => clearTimeout(timer);
  }, [index, still]);

  if (width <= 0) return null;

  const palette: Palette = {
    ink: scheme === 'light' ? pigments.ocreRouge : pigments.braise,
    ink2: scheme === 'light' ? pigments.ocreJaune : pigments.ocreJauneVif,
    line: colors.text,
    background: colors.background,
    star: scheme === 'light' ? pigments.ocreJaune : pigments.kaolin,
  };
  const name: NotificationSceneName = reduceMotion ? 'coeurs' : (NOTIFICATION_SCENES[index] ?? 'coeurs');
  const Scene = COMPONENTS[name];

  return (
    <View
      style={[styles.root, { width, height }]}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      accessibilityLabel={fr.home.scene}
      testID={`scene-${name}`}>
      <Fading key={`${name}-${index}`} still={still}>
        <Scene width={width} height={height} palette={palette} still={still} />
      </Fading>
      {/* Le dessin s'efface vers le titre, à gauche. */}
      <Svg style={StyleSheet.absoluteFill} width={width} height={height}>
        <Defs>
          <LinearGradient id="fonduNotifs" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={colors.background} stopOpacity={1} />
            <Stop offset="0.3" stopColor={colors.background} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={width} height={height} fill="url(#fonduNotifs)" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { overflow: 'hidden' },
  abs: { position: 'absolute' },
});
