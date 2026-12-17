import { Image } from 'expo-image';
import { useIsFocused } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Easing, interpolate, useReducedMotion } from 'react-native-reanimated';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';

import { Braises } from '@/features/auth/grotte/Braises';
import { pigments, useTheme } from '@/theme';

import { Layer, useLoop } from './HomeScenes';

const images = {
  ciel: require('../../assets/grotte/ciel.webp'),
  archeJour: require('../../assets/grotte/arche-jour.webp'),
  archeNuit: require('../../assets/grotte/arche-nuit.webp'),
  avant: require('../../assets/grotte/avant.webp'),
  avantNuit: require('../../assets/grotte/avant-nuit.webp'),
};
// Proportions des peintures (largeur / hauteur) et place du foyer sous l'arche.
const ARCHE_RATIO = 675 / 1200;
const AVANT_RATIO = 519 / 1400;
const FOYER = { x: 0.668, y: 0.8 };

type Props = {
  width: number;
  height: number;
  /** page : tout l'écran ; bandeau : une carte au-dessus des anciennes notifications. */
  variant?: 'page' | 'bandeau';
  /** iPhone Duo : écran plus court, l'arche descend pour laisser le texte sous la pastille. */
  duo?: boolean;
};

/** Mesures du décor, reprises des maquettes (390 × 844 et Duo 466 × 678). */
export function decorArche(width: number, height: number, variant: 'page' | 'bandeau', duo: boolean) {
  const page = variant === 'page';
  const aw = width * (page ? (duo ? 1 : 1.25) : 1.05);
  const ah = aw * ARCHE_RATIO;
  const ab = height * (page ? (duo ? 0.94 : 0.8) : 1.02);
  const at = ab - ah;
  const al = (width - aw) / 2 - width * (page ? 0.08 : 0.04);
  const vw = width * (page ? 1.5 : 1.2);
  const vh = vw * AVANT_RATIO;
  return {
    arche: { left: al, top: at, width: aw, height: ah },
    foyer: { x: al + aw * FOYER.x, y: at + ah * FOYER.y },
    avant: {
      left: (width - vw) / 2,
      top: Math.max(height - vh * 0.82, ab - vh * 0.42),
      width: vw,
      height: vh,
    },
  };
}

/**
 * « Rien de nouveau pour l'instant » : le décor peint des écrans de connexion. La tribu est
 * assise autour du feu, sous l'arche ; le feu danse et les braises montent. Le soir en sombre.
 */
export function ArcheVide({ width, height, variant = 'page', duo = false }: Props) {
  const { scheme, colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const focused = useIsFocused();
  const still = reduceMotion || !focused;
  const nuit = scheme === 'dark';
  if (width <= 0 || height <= 0) return null;
  const d = decorArche(width, height, variant, duo);
  const people = nuit ? '#1A1310' : colors.text;
  const s = variant === 'page' ? 1 : 0.8;

  return (
    <View
      testID="arche-vide"
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.root, { width, height }]}>
      <Image source={images.ciel} style={StyleSheet.absoluteFill} contentFit="cover" />
      {nuit ? (
        <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
          <Defs>
            <LinearGradient id="nuitArche" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#0D0B14" stopOpacity={0.88} />
              <Stop offset="0.45" stopColor="#1D1620" stopOpacity={0.88} />
              <Stop offset="1" stopColor="#2A1D17" stopOpacity={0.88} />
            </LinearGradient>
          </Defs>
          <Rect width={width} height={height} fill="url(#nuitArche)" />
          {Array.from({ length: 36 }, (_, i) => (
            <Circle
              key={i}
              cx={(i * 97 + 31) % width}
              cy={(i * 53 + 17) % (height * 0.5)}
              r={0.8 + (i % 3) * 0.5}
              fill={pigments.kaolin}
              opacity={0.35 + (i % 4) * 0.15}
            />
          ))}
        </Svg>
      ) : null}
      <Image
        source={nuit ? images.archeNuit : images.archeJour}
        style={[styles.abs, d.arche]}
        contentFit="fill"
      />

      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id="lueurArche" cx="50%" cy="50%" rx="50%" ry="50%">
            <Stop offset="0" stopColor={pigments.ocreJauneVif} stopOpacity={nuit ? 0.75 : 0.5} />
            <Stop offset="1" stopColor={pigments.ocreJauneVif} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Ellipse cx={d.foyer.x} cy={d.foyer.y - 14 * s} rx={80 * s} ry={50 * s} fill="url(#lueurArche)" />
        <Path
          d={`M${d.foyer.x - 16 * s} ${d.foyer.y + 6 * s} L${d.foyer.x + 16 * s} ${d.foyer.y + 6 * s} M${d.foyer.x - 13 * s} ${d.foyer.y + 1 * s} L${d.foyer.x + 13 * s} ${d.foyer.y + 9 * s} M${d.foyer.x + 13 * s} ${d.foyer.y + 1 * s} L${d.foyer.x - 13 * s} ${d.foyer.y + 9 * s}`}
          stroke="#5A2E1C"
          strokeWidth={3.6 * s}
          strokeLinecap="round"
        />
      </Svg>

      <Assis
        x={d.foyer.x - 30 * s}
        y={d.foyer.y}
        s={0.55 * s}
        color={people}
        flip={false}
        delay={0}
        still={still}
      />
      <Assis
        x={d.foyer.x + 30 * s}
        y={d.foyer.y}
        s={0.55 * s}
        color={people}
        flip
        delay={1200}
        still={still}
      />
      <Flamme
        x={d.foyer.x}
        y={d.foyer.y}
        s={s}
        color={pigments.braise}
        path={GRANDE}
        delay={0}
        still={still}
      />
      <Flamme
        x={d.foyer.x}
        y={d.foyer.y}
        s={s}
        color={pigments.ocreJauneVif}
        path={PETITE}
        delay={300}
        still={still}
      />
      <Braises
        x={d.foyer.x}
        y={d.foyer.y - 20 * s}
        largeur={20}
        nombre={8}
        montee={variant === 'page' ? 110 : 60}
        arret={still}
      />

      <Image
        source={nuit ? images.avantNuit : images.avant}
        style={[styles.abs, d.avant]}
        contentFit="fill"
      />
    </View>
  );
}

const GRANDE = 'M0 7 C-14 -2 -13 -14 -4 -26 C-3 -14 3 -14 3 -20 C12 -11 13 -1 0 7 Z';
const PETITE = 'M0 7 C-7 2 -7 -5 -1 -12 C0 -5 4 -5 4 -8 C7 -3 7 3 0 7 Z';

function Flamme({
  x,
  y,
  s,
  color,
  path,
  delay,
  still,
}: {
  x: number;
  y: number;
  s: number;
  color: string;
  path: string;
  delay: number;
  still: boolean;
}) {
  const flick = useLoop(900, still, delay, Easing.inOut(Easing.quad));
  const w = 28 * s;
  const h = 36 * s;
  return (
    <Layer
      left={x - w / 2}
      top={y - h + 7 * s}
      width={w}
      height={h}
      progress={flick}
      animate={(p) => {
        'worklet';
        return {
          transform: [
            { translateY: h / 2 },
            { scaleX: interpolate(p, [0, 0.3, 0.6, 1], [1, 0.92, 1.06, 1]) },
            { scaleY: interpolate(p, [0, 0.3, 0.6, 1], [1, 1.12, 0.9, 1]) },
            { translateY: -h / 2 },
          ],
        };
      }}>
      <Svg width={w} height={h} viewBox="-14 -29 28 36">
        <Path d={path} fill={color} />
      </Svg>
    </Layer>
  );
}

/** Une personne assise près du feu, qui respire doucement. */
function Assis({
  x,
  y,
  s,
  color,
  flip,
  delay,
  still,
}: {
  x: number;
  y: number;
  s: number;
  color: string;
  flip: boolean;
  delay: number;
  still: boolean;
}) {
  const breath = useLoop(3600, still, delay, Easing.inOut(Easing.sin));
  const w = 36 * s;
  const h = 46 * s;
  return (
    <Layer
      left={x - w / 2}
      top={y - 40 * s}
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
        <Path d="M-10 6 C-12 -8 -10 -21 -1 -21 C7 -21 9 -12 8 -4 L16 -4 C18 -4 18 6 14 6 Z" fill={color} />
        <Path d="M5 -14 L14 -9" stroke={color} strokeWidth={4} strokeLinecap="round" />
      </Svg>
    </Layer>
  );
}

const styles = StyleSheet.create({
  root: { position: 'absolute', left: 0, top: 0, overflow: 'hidden' },
  abs: { position: 'absolute' },
});
