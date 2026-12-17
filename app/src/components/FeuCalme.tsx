import { useIsFocused } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Easing, interpolate, useReducedMotion } from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import { Text } from '@/components/Text';
import { fr } from '@/i18n/fr';
import { pigments, radius, space, useTheme } from '@/theme';

import { Layer, useLoop } from './HomeScenes';

const SCENE_W = 260;
const SCENE_H = 120;
const FIRE_X = SCENE_W / 2;
const GROUND = 100;

/**
 * « Rien de nouveau pour l'instant » : la tribu se repose autour du feu, sous la lune.
 * Le feu danse, les braises montent, les étoiles scintillent et les gens respirent doucement.
 */
export function FeuCalme({ compact = false }: { compact?: boolean }) {
  const { colors, scheme } = useTheme();
  const reduceMotion = useReducedMotion();
  const focused = useIsFocused();
  const still = reduceMotion || !focused;
  const ink = scheme === 'light' ? pigments.ocreRouge : pigments.braise;
  const ink2 = scheme === 'light' ? pigments.ocreJaune : pigments.ocreJauneVif;
  const star = scheme === 'light' ? pigments.ocreJaune : pigments.kaolin;

  return (
    <View
      testID="feu-calme"
      style={[
        styles.card,
        compact ? styles.cardCompact : null,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}>
      <View style={styles.scene} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Moon color={star} still={still} />
        <Star x={40} y={18} color={star} delay={0} still={still} />
        <Star x={78} y={6} color={star} delay={700} still={still} />
        <Star x={170} y={14} color={star} delay={1400} still={still} />
        <Star x={118} y={24} color={star} delay={2100} still={still} />

        <View style={[styles.abs, { left: 0, top: GROUND - 2 }]}>
          <Svg width={SCENE_W} height={8}>
            <Path
              d={`M20 4 Q${SCENE_W / 2} -2 ${SCENE_W - 20} 4`}
              stroke={colors.border}
              strokeWidth={2}
              fill="none"
              strokeLinecap="round"
            />
          </Svg>
        </View>

        <Sitter x={FIRE_X - 68} color={colors.text} flip={false} delay={0} still={still} />
        <Sitter x={FIRE_X + 72} color={colors.text} flip delay={1200} still={still} />
        <Sitter x={FIRE_X + 38} color={colors.textMuted} flip delay={600} still={still} small />

        <View style={[styles.abs, { left: FIRE_X - 22, top: GROUND - 10 }]}>
          <Svg width={44} height={14} viewBox="-22 0 44 14">
            <Path
              d="M-18 9 L18 9 M-15 4 L15 12 M15 4 L-15 12"
              stroke={ink}
              strokeWidth={4}
              strokeLinecap="round"
              opacity={0.75}
            />
          </Svg>
        </View>
        <Flame
          color={ink}
          path="M0 5 C-10 -2 -9 -10 -3 -18 C-2 -10 2 -10 2 -14 C8 -8 9 -1 0 5 Z"
          delay={0}
          still={still}
        />
        <Flame
          color={ink2}
          path="M0 5 C-5 1 -5 -4 -1 -9 C0 -4 3 -4 3 -6 C5 -2 5 2 0 5 Z"
          delay={300}
          still={still}
        />
        {[0, 700, 1400, 2100].map((delay, i) => (
          <Ember
            key={delay}
            color={i % 2 ? ink : ink2}
            x={FIRE_X - 3 + (i - 1.5) * 4}
            delay={delay}
            still={still}
          />
        ))}
      </View>
      <Text variant="bodyStrong" style={styles.title}>
        {fr.notifications.calmTitle}
      </Text>
      <Text tone="muted" style={styles.body}>
        {fr.notifications.calmBody}
      </Text>
    </View>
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
      left={FIRE_X - 24}
      top={GROUND - 54}
      width={48}
      height={56}
      progress={flick}
      animate={(p) => {
        'worklet';
        return {
          transform: [
            { translateY: 28 },
            { scaleX: interpolate(p, [0, 0.3, 0.6, 1], [1, 0.92, 1.06, 1]) },
            { scaleY: interpolate(p, [0, 0.3, 0.6, 1], [1, 1.14, 0.9, 1]) },
            { translateY: -28 },
          ],
        };
      }}>
      <Svg width={48} height={56} viewBox="-12 -21 24 28">
        <Path d={path} fill={color} />
      </Svg>
    </Layer>
  );
}

function Ember({ color, x, delay, still }: { color: string; x: number; delay: number; still: boolean }) {
  const rise = useLoop(2800, still, delay);
  return (
    <Layer
      left={x}
      top={GROUND - 50}
      width={6}
      height={6}
      progress={rise}
      animate={(p) => {
        'worklet';
        return {
          opacity: still ? 0 : interpolate(p, [0, 0.15, 1], [0, 1, 0]),
          transform: [{ translateX: Math.sin(p * 6) * 6 }, { translateY: -p * 46 }],
        };
      }}>
      <Svg width={6} height={6}>
        <Circle cx={3} cy={3} r={2} fill={color} />
      </Svg>
    </Layer>
  );
}

/** Une personne assise près du feu, qui respire doucement. */
function Sitter({
  x,
  color,
  flip,
  delay,
  still,
  small = false,
}: {
  x: number;
  color: string;
  flip: boolean;
  delay: number;
  still: boolean;
  small?: boolean;
}) {
  const breath = useLoop(3600, still, delay, Easing.inOut(Easing.sin));
  const scale = small ? 0.75 : 1;
  const w = 36 * scale;
  const h = 46 * scale;
  return (
    <Layer
      left={x - w / 2}
      top={GROUND - h + 2}
      width={w}
      height={h}
      progress={breath}
      animate={(p) => {
        'worklet';
        return {
          transform: [
            { scaleX: flip ? -1 : 1 },
            { translateY: h / 2 },
            { scaleY: interpolate(p, [0, 0.5, 1], [1, 1.04, 1]) },
            { translateY: -h / 2 },
          ],
        };
      }}>
      <Svg width={w} height={h} viewBox="-18 -40 36 46">
        <Circle cx={-1} cy={-31} r={6.5} fill={color} />
        {/* Dos, puis genoux repliés vers le feu. */}
        <Path d="M-10 6 C-12 -8 -10 -21 -1 -21 C7 -21 9 -12 8 -4 L16 -4 C18 -4 18 6 14 6 Z" fill={color} />
        <Path d="M5 -14 L14 -9" stroke={color} strokeWidth={4} strokeLinecap="round" />
      </Svg>
    </Layer>
  );
}

function Moon({ color, still }: { color: string; still: boolean }) {
  const glow = useLoop(5000, still, 0, Easing.inOut(Easing.sin));
  return (
    <Layer
      left={SCENE_W - 52}
      top={4}
      width={28}
      height={28}
      progress={glow}
      animate={(p) => {
        'worklet';
        return { opacity: interpolate(p, [0, 0.5, 1], [0.85, 1, 0.85]) };
      }}>
      <Svg width={28} height={28} viewBox="0 0 28 28">
        <Path d="M18 3 A11 11 0 1 0 25 20 A9 9 0 1 1 18 3 Z" fill={color} />
      </Svg>
    </Layer>
  );
}

function Star({
  x,
  y,
  color,
  delay,
  still,
}: {
  x: number;
  y: number;
  color: string;
  delay: number;
  still: boolean;
}) {
  const twinkle = useLoop(2800, still, delay, Easing.inOut(Easing.sin));
  return (
    <Layer
      left={x}
      top={y}
      width={6}
      height={6}
      progress={twinkle}
      animate={(p) => {
        'worklet';
        return { opacity: interpolate(p, [0, 0.5, 1], [0.25, 1, 0.25]) };
      }}>
      <Svg width={6} height={6}>
        <Circle cx={3} cy={3} r={1.6} fill={color} />
      </Svg>
    </Layer>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    gap: space[1],
    paddingTop: space[4],
    paddingBottom: space[5],
    paddingHorizontal: space[4],
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  cardCompact: { paddingTop: space[3], paddingBottom: space[4] },
  scene: { width: SCENE_W, height: SCENE_H },
  abs: { position: 'absolute' },
  title: { marginTop: space[2], textAlign: 'center' },
  body: { textAlign: 'center', maxWidth: 300 },
});
