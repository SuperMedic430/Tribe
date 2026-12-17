import { useIsFocused } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { fr } from '@/i18n/fr';
import { pigments, useTheme } from '@/theme';

// Les petites scènes peintes à droite du logo, sur l'accueil. Elles passent l'une après l'autre,
// comme des dessins qui s'animent sur la paroi, et s'effacent vers le logo.
export const SCENES = ['oiseaux', 'pecheur', 'feu', 'mains', 'ciel', 'nuit'] as const;
export type SceneName = (typeof SCENES)[number];

/** Durée d'une scène, fondus compris. */
export const SCENE_MS = 9000;
const FADE_MS = 700;

export type Palette = { ink: string; ink2: string; line: string; background: string; star: string };

export type SceneProps = { width: number; height: number; palette: Palette; still: boolean };

/** Une valeur qui va de 0 à 1 en boucle. Immobile (0) quand on réduit les animations. */
export function useLoop(duration: number, still: boolean, delay = 0, easing = Easing.linear) {
  const progress = useSharedValue(0);
  useEffect(() => {
    if (still) return;
    progress.value = withDelay(delay, withRepeat(withTiming(1, { duration, easing }), -1, false));
    return () => cancelAnimation(progress);
  }, [progress, duration, delay, easing, still]);
  return progress;
}

/** Une couche positionnée dans la scène, animée selon une boucle. */
export function Layer({
  left,
  top,
  width,
  height,
  progress,
  animate,
  children,
}: {
  left: number;
  top: number;
  width: number;
  height: number;
  progress?: SharedValue<number>;
  animate?: (p: number) => ViewStyle;
  children: ReactNode;
}) {
  const style = useAnimatedStyle(() =>
    progress && animate ? (animate(progress.value) as Record<string, unknown>) : {},
  );
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left, top, width, height }, style]}>
      {children}
    </Animated.View>
  );
}

function Bird({ color, size, delay, still }: { color: string; size: number; delay: number; still: boolean }) {
  const flap = useLoop(500, still, delay, Easing.inOut(Easing.quad));
  return (
    <Layer
      left={0}
      top={0}
      width={size}
      height={size * 0.6}
      progress={flap}
      animate={(p) => {
        'worklet';
        return { transform: [{ scaleY: interpolate(p, [0, 0.5, 1], [1, -0.5, 1]) }] };
      }}>
      <Svg width={size} height={size * 0.6} viewBox="-11 -7 22 13">
        <Path
          d="M-10 0 C-6 -6 -2 -5 0 0 C2 -5 6 -6 10 0"
          stroke={color}
          strokeWidth={2.6}
          strokeLinecap="round"
          fill="none"
        />
      </Svg>
    </Layer>
  );
}

function Oiseaux({ width, height, palette, still }: SceneProps) {
  const fly = useLoop(SCENE_MS, still);
  const flock = [
    { x: 0, y: -6, s: 30 },
    { x: 30, y: 6, s: 24 },
    { x: 56, y: -10, s: 21 },
    { x: 96, y: 2, s: 27 },
    { x: 130, y: -4, s: 20 },
  ];
  // Immobiles, les oiseaux restent au milieu de la scène.
  const start = still ? width * 0.35 : width + 20;
  return (
    <Layer
      left={start}
      top={0}
      width={200}
      height={height}
      progress={fly}
      animate={(p) => {
        'worklet';
        return { transform: [{ translateX: -p * (width + 200) }] };
      }}>
      {flock.map((bird, index) => (
        <View
          key={index}
          style={{ position: 'absolute', left: bird.x, top: height / 2 + bird.y - bird.s * 0.3 }}>
          <Bird
            color={index % 2 === 0 ? palette.ink : palette.ink2}
            size={bird.s}
            delay={index * 120}
            still={still}
          />
        </View>
      ))}
    </Layer>
  );
}

function Pecheur({ width, height, palette, still }: SceneProps) {
  const waves = useLoop(2000, still);
  const bob = useLoop(1600, still, 0, Easing.inOut(Easing.sin));
  const jump = useLoop(3200, still, 600);
  const water = height - 12;
  const boatX = width - 70;
  return (
    <>
      {/* L'eau : un trait ondulé qui glisse. */}
      <Layer
        left={0}
        top={water - 4}
        width={width + 40}
        height={8}
        progress={waves}
        animate={(p) => {
          'worklet';
          return { transform: [{ translateX: -p * 20 }] };
        }}>
        <Svg width={width + 40} height={8} viewBox={`0 -4 ${width + 40} 8`}>
          <Path
            d={Array.from(
              { length: Math.ceil((width + 40) / 20) },
              (_, i) => `${i === 0 ? 'M0 0 ' : ''}Q${i * 20 + 5} -3 ${i * 20 + 10} 0 T${i * 20 + 20} 0`,
            ).join(' ')}
            stroke={palette.ink2}
            strokeWidth={2}
            strokeLinecap="round"
            fill="none"
            opacity={0.8}
          />
        </Svg>
      </Layer>
      {/* Le poisson qui saute. */}
      <Layer
        left={boatX - 96}
        top={water - 10}
        width={18}
        height={10}
        progress={jump}
        animate={(p) => {
          'worklet';
          const t = Math.min(p / 0.35, 1);
          return {
            opacity: p < 0.35 ? 1 : 0,
            transform: [
              { translateX: -t * 26 },
              { translateY: -Math.sin(t * Math.PI) * 18 },
              { rotate: `${interpolate(t, [0, 1], [-40, 40])}deg` },
            ],
          };
        }}>
        <Svg width={18} height={10} viewBox="-9 -5 18 10">
          <Path d="M-7 0 C-4 -4 3 -4 5 0 C3 4 -4 4 -7 0 Z M5 0 L9 -4 L9 4 Z" fill={palette.ink} />
        </Svg>
      </Layer>
      {/* Le bouchon. */}
      <Layer
        left={boatX - 50}
        top={water - 6}
        width={8}
        height={10}
        progress={bob}
        animate={(p) => {
          'worklet';
          return { transform: [{ translateY: Math.sin(p * Math.PI * 2) * 1.6 }] };
        }}>
        <Svg width={8} height={10} viewBox="-4 -5 8 10">
          <Circle cx={0} cy={0} r={3.2} fill={palette.ink} />
        </Svg>
      </Layer>
      {/* Le pêcheur dans sa barque, sa canne et sa ligne. */}
      <Layer
        left={boatX - 50}
        top={0}
        width={84}
        height={height}
        progress={bob}
        animate={(p) => {
          'worklet';
          return { transform: [{ rotate: `${Math.sin(p * Math.PI * 2) * 2.5}deg` }] };
        }}>
        <Svg width={84} height={height} viewBox={`-50 ${-water} 84 ${height}`}>
          <Path
            d="M4 -16 L-34 -32 L-46 -4"
            stroke={palette.line}
            strokeWidth={1.2}
            fill="none"
            opacity={0.7}
          />
          <Path d="M5 -12 L-34 -32" stroke={palette.line} strokeWidth={2.2} strokeLinecap="round" />
          <Circle cx={8} cy={-22} r={4} fill={palette.line} />
          <Path d="M2 -1 C1 -8 3 -17 8 -17 C13 -17 15 -8 14 -1 Z" fill={palette.line} />
          <Path d="M5 -12 L10 -10" stroke={palette.line} strokeWidth={3} strokeLinecap="round" />
          <Path d="M-14 -2 L30 -2 L24 6 L-8 6 Z" fill={palette.line} />
        </Svg>
      </Layer>
    </>
  );
}

function Flame({
  color,
  path,
  delay,
  still,
}: {
  color: string;
  path: string;
  delay: number;
  still: boolean;
}) {
  const flick = useLoop(900, still, delay, Easing.inOut(Easing.quad));
  return (
    <Layer
      left={0}
      top={0}
      width={24}
      height={28}
      progress={flick}
      animate={(p) => {
        'worklet';
        return {
          transform: [
            { translateY: 14 },
            { scaleX: interpolate(p, [0, 0.3, 0.6, 1], [1, 0.92, 1.06, 1]) },
            { scaleY: interpolate(p, [0, 0.3, 0.6, 1], [1, 1.12, 0.9, 1]) },
            { translateY: -14 },
          ],
        };
      }}>
      <Svg width={24} height={28} viewBox="-12 -21 24 28">
        <Path d={path} fill={color} />
      </Svg>
    </Layer>
  );
}

function Ember({ color, x, delay, still }: { color: string; x: number; delay: number; still: boolean }) {
  const rise = useLoop(2400, still, delay);
  return (
    <Layer
      left={x}
      top={0}
      width={4}
      height={4}
      progress={rise}
      animate={(p) => {
        'worklet';
        return {
          opacity: still ? 0 : interpolate(p, [0, 0.15, 1], [0, 1, 0]),
          transform: [{ translateX: -p * 12 }, { translateY: -p * 30 }],
        };
      }}>
      <Svg width={4} height={4}>
        <Circle cx={2} cy={2} r={1.6} fill={color} />
      </Svg>
    </Layer>
  );
}

function Feu({ width, height, palette, still }: SceneProps) {
  const cx = width - 70;
  const base = height / 2 + 12;
  const person = (dx: number, flip: boolean) => (
    <View
      key={dx}
      pointerEvents="none"
      style={[styles.abs, { left: cx + dx - 12, top: base - 24, transform: [{ scaleX: flip ? -1 : 1 }] }]}>
      <Svg width={24} height={32} viewBox="-12 -24 24 32">
        <Circle cx={0} cy={-17} r={4.2} fill={palette.line} />
        <Path d="M-7 6 C-8 -3 -6 -11 0 -11 C6 -11 8 -3 7 6 Z" fill={palette.line} />
        <Path d="M4 -7 L11 -3" stroke={palette.line} strokeWidth={3} strokeLinecap="round" />
      </Svg>
    </View>
  );
  return (
    <>
      {person(-32, false)}
      {person(32, true)}
      <View pointerEvents="none" style={[styles.abs, { left: cx - 16, top: base - 2 }]}>
        <Svg width={32} height={14} viewBox="-16 0 32 14">
          <Path
            d="M-14 8 L14 8 M-12 4 L12 10 M12 4 L-12 10"
            stroke={palette.ink}
            strokeWidth={3}
            strokeLinecap="round"
            opacity={0.7}
          />
        </Svg>
      </View>
      <View
        pointerEvents="none"
        style={[styles.abs, { left: cx - 12, top: base - 15, width: 24, height: 28 }]}>
        <Flame
          color={palette.ink}
          path="M0 5 C-10 -2 -9 -10 -3 -18 C-2 -10 2 -10 2 -14 C8 -8 9 -1 0 5 Z"
          delay={0}
          still={still}
        />
        <Flame
          color={palette.ink2}
          path="M0 5 C-5 1 -5 -4 -1 -9 C0 -4 3 -4 3 -6 C5 -2 5 2 0 5 Z"
          delay={300}
          still={still}
        />
      </View>
      <View pointerEvents="none" style={[styles.abs, { left: cx - 2, top: base - 20 }]}>
        <Ember color={palette.ink2} x={-2} delay={0} still={still} />
        <Ember color={palette.ink} x={3} delay={800} still={still} />
        <Ember color={palette.ink2} x={0} delay={1600} still={still} />
      </View>
    </>
  );
}

function Hand({ color, size }: { color: string; size: number }) {
  return (
    <Svg width={size} height={size * 1.1} viewBox="20 2 58 112">
      <G fill={color}>
        <Rect x={26} y={52} width={48} height={50} rx={20} />
        <Rect x={28} y={14} width={11} height={48} rx={5.5} transform="rotate(-6 33 60)" />
        <Rect x={41} y={6} width={11} height={54} rx={5.5} />
        <Rect x={54} y={12} width={11} height={50} rx={5.5} transform="rotate(5 59 60)" />
        <Rect x={64} y={28} width={10} height={38} rx={5} transform="rotate(14 69 64)" />
        <Rect x={24} y={52} width={11} height={38} rx={5.5} transform="rotate(-38 29 88)" />
      </G>
    </Svg>
  );
}

function Stamp({
  left,
  top,
  size,
  rotate,
  color,
  delay,
  still,
}: {
  left: number;
  top: number;
  size: number;
  rotate: number;
  color: string;
  delay: number;
  still: boolean;
}) {
  const stamp = useLoop(6000, still, delay, Easing.out(Easing.quad));
  return (
    <Layer
      left={left}
      top={top}
      width={size}
      height={size * 1.1}
      progress={stamp}
      animate={(p) => {
        'worklet';
        return {
          opacity: still ? 0.85 : interpolate(p, [0, 0.08, 0.14, 0.7, 0.85, 1], [0, 0, 0.85, 0.85, 0, 0]),
          transform: [
            { rotate: `${rotate}deg` },
            { scale: still ? 1 : interpolate(p, [0, 0.08, 0.14, 1], [1.4, 1.4, 1, 1]) },
          ],
        };
      }}>
      <Hand color={color} size={size} />
    </Layer>
  );
}

function Mains({ width, height, palette, still }: SceneProps) {
  const hands = [
    { x: width - 40, y: 2, s: 22, r: -10, d: 0 },
    { x: width - 84, y: -4, s: 19, r: 8, d: 1200 },
    { x: width - 128, y: 4, s: 20, r: -4, d: 2400 },
    { x: width - 170, y: -2, s: 18, r: 12, d: 3600 },
  ];
  return (
    <>
      {hands.map((hand, index) => (
        <Stamp
          key={index}
          left={hand.x - hand.s / 2}
          top={height / 2 + hand.y - hand.s * 0.55}
          size={hand.s}
          rotate={hand.r}
          color={index % 2 === 0 ? palette.ink : palette.ink2}
          delay={hand.d}
          still={still}
        />
      ))}
    </>
  );
}

function Drift({ height, still, children }: { height: number; still: boolean; children: ReactNode }) {
  const drift = useLoop(14000, still, 0, Easing.inOut(Easing.sin));
  return (
    <Layer
      left={0}
      top={0}
      width={0}
      height={height}
      progress={drift}
      animate={(p) => {
        'worklet';
        const t = Math.sin(p * Math.PI);
        return { transform: [{ translateX: -26 * t }, { translateY: 4 * t }] };
      }}>
      {children}
    </Layer>
  );
}

function Ciel({ width, height, palette, still }: SceneProps) {
  const spin = useLoop(30000, still);
  const cy = height / 2;
  return (
    <Drift height={height} still={still}>
      <Layer
        left={width - 60 - 22}
        top={cy - 22}
        width={44}
        height={44}
        progress={spin}
        animate={(p) => {
          'worklet';
          return { transform: [{ rotate: `${p * 360}deg` }] };
        }}>
        <Svg width={44} height={44} viewBox="-22 -22 44 44">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
            <Path
              key={angle}
              d="M0 -15 L0 -21"
              transform={`rotate(${angle})`}
              stroke={palette.ink2}
              strokeWidth={2.6}
              strokeLinecap="round"
            />
          ))}
          <Circle r={10} fill={palette.ink2} />
        </Svg>
      </Layer>
      <View pointerEvents="none" style={[styles.abs, { left: width - 140, top: cy - 12 }]}>
        <Bird color={palette.ink} size={15} delay={0} still={still} />
      </View>
      <View pointerEvents="none" style={[styles.abs, { left: width - 118, top: cy - 2 }]}>
        <Bird color={palette.ink} size={12} delay={200} still={still} />
      </View>
    </Drift>
  );
}

function Star({
  x,
  y,
  r,
  delay,
  color,
  still,
}: {
  x: number;
  y: number;
  r: number;
  delay: number;
  color: string;
  still: boolean;
}) {
  const twinkle = useLoop(2200, still, delay, Easing.inOut(Easing.sin));
  return (
    <Layer
      left={x - r}
      top={y - r}
      width={r * 2}
      height={r * 2}
      progress={twinkle}
      animate={(p) => {
        'worklet';
        return { opacity: still ? 0.8 : 0.25 + 0.75 * Math.sin(p * Math.PI) };
      }}>
      <Svg width={r * 2} height={r * 2}>
        <Circle cx={r} cy={r} r={r} fill={color} />
      </Svg>
    </Layer>
  );
}

function Nuit({ width, height, palette, still }: SceneProps) {
  const cy = height / 2;
  const stars = [
    { x: width - 120, y: cy - 12, r: 1.6, d: 0 },
    { x: width - 150, y: cy + 6, r: 1.3, d: 700 },
    { x: width - 96, y: cy + 10, r: 1.4, d: 1300 },
    { x: width - 180, y: cy - 6, r: 1.5, d: 1800 },
    { x: width - 30, y: cy + 14, r: 1.2, d: 400 },
    { x: width - 205, y: cy + 10, r: 1.2, d: 1000 },
  ];
  return (
    <>
      {stars.map((star, index) => (
        <Star key={index} {...star} delay={star.d} color={palette.star} still={still} />
      ))}
      <Drift height={height} still={still}>
        <View pointerEvents="none" style={[styles.abs, { left: width - 58 - 12, top: cy - 12 }]}>
          <Svg width={24} height={24} viewBox="-12 -12 24 24">
            <Circle r={10} fill={palette.ink2} />
            <Circle cx={5} cy={-4} r={9} fill={palette.background} />
          </Svg>
        </View>
      </Drift>
    </>
  );
}

const COMPONENTS: Record<SceneName, (props: SceneProps) => ReactNode> = {
  oiseaux: Oiseaux,
  pecheur: Pecheur,
  feu: Feu,
  mains: Mains,
  ciel: Ciel,
  nuit: Nuit,
};

/** Une scène qui apparaît en fondu, joue, puis s'efface avant la suivante. */
export function Fading({ still, children }: { still: boolean; children: ReactNode }) {
  const opacity = useSharedValue(still ? 1 : 0);
  useEffect(() => {
    if (still) return;
    opacity.value = withSequence(
      withTiming(1, { duration: FADE_MS }),
      withDelay(SCENE_MS - FADE_MS * 3, withTiming(0, { duration: FADE_MS })),
    );
    return () => cancelAnimation(opacity);
  }, [opacity, still]);
  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return <Animated.View style={[StyleSheet.absoluteFill, style]}>{children}</Animated.View>;
}

type HomeScenesProps = { width: number; height: number };

/**
 * Les scènes de l'accueil, à droite du logo : oiseaux, pêcheur, feu, mains, ciel, nuit. Elles
 * s'enchaînent seules et s'arrêtent quand l'accueil n'est pas à l'écran. Si la personne réduit les
 * animations, une seule scène reste, immobile.
 */
export function HomeScenes({ width, height }: HomeScenesProps) {
  const { colors, scheme } = useTheme();
  const reduceMotion = useReducedMotion();
  const focused = useIsFocused();
  const [index, setIndex] = useState(0);
  const still = reduceMotion || !focused;

  useEffect(() => {
    if (still) return;
    const timer = setTimeout(() => setIndex((current) => (current + 1) % SCENES.length), SCENE_MS);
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
  const name: SceneName = reduceMotion
    ? scheme === 'light'
      ? 'ciel'
      : 'nuit'
    : (SCENES[index] ?? 'oiseaux');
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
      {/* Le dessin s'efface vers le logo, à gauche. */}
      <Svg style={StyleSheet.absoluteFill} width={width} height={height}>
        <Defs>
          <LinearGradient id="fondu" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={colors.background} stopOpacity={1} />
            <Stop offset="0.38" stopColor={colors.background} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={width} height={height} fill="url(#fondu)" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { overflow: 'hidden' },
  abs: { position: 'absolute' },
});
