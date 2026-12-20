import { useMemo, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';

import { circleGeometry, placeTribe, spotAt } from '@/features/tribe/circle';
import { pigments } from '@/theme';

/** Les têtes changent de pigment d'un ami à l'autre, comme sur la paroi. */
const HEADS = [
  pigments.braise,
  pigments.ocreJauneVif,
  pigments.ocreJaune,
  pigments.ocreRouge,
  pigments.terreDeSienne,
];
const BODY = 'M50 36 L50 76 M50 44 L6 68 M50 44 L94 68 M50 76 L32 112 M50 76 L68 112';

type TribeRingProps = {
  /** Rayon du pointillé de la limite (200). */
  limit: number;
  /** Nombre d'amis : un humain chacun. */
  count: number;
  /** Couleur des corps, peints à l'ocre. */
  ink: string;
  /** Couleur du pointillé de la limite. */
  line: string;
  label: string;
  /** Toucher un humain : l'index de l'ami. */
  onPressMember?: (index: number) => void;
  /** Au centre : le nombre et la recherche. */
  children?: ReactNode;
};

/** La tribu en cercle autour de la recherche : un humain par ami, le cercle grossit jusqu'à la limite. */
export function TribeRing({ limit, count, ink, line, label, onPressMember, children }: TribeRingProps) {
  const geometry = useMemo(() => circleGeometry(limit), [limit]);
  const spots = useMemo(() => placeTribe(count, geometry), [count, geometry]);
  const size = Math.ceil(limit * 2 + 8);
  const center = size / 2;
  const figure = geometry.figure;
  const outer = spots.at(-1)?.radius ?? geometry.first;

  return (
    <View style={{ width: size, height: size }}>
      <Pressable
        accessible
        accessibilityRole="image"
        accessibilityLabel={label}
        style={StyleSheet.absoluteFill}
        onPress={(event) => {
          if (!onPressMember) return;
          const { locationX, locationY } = event.nativeEvent;
          const index = spotAt(spots, locationX - center, locationY - center, figure * 1.1);
          if (index !== null) onPressMember(index);
        }}>
        <Svg width={size} height={size} accessible={false}>
          {/* La limite de 200, discrète : la tribu grandit vers elle. */}
          <Circle
            cx={center}
            cy={center}
            r={limit}
            fill="none"
            stroke={line}
            strokeOpacity={0.32}
            strokeWidth={1.6}
            strokeDasharray="2 7"
            strokeLinecap="round"
          />
          {/* Le tour de la tribu aujourd'hui. */}
          <Circle
            cx={center}
            cy={center}
            r={outer}
            fill="none"
            stroke={ink}
            strokeOpacity={0.3}
            strokeWidth={1.4}
            strokeDasharray="1 6"
            strokeLinecap="round"
          />
          {spots.map((spot, index) => (
            <G
              key={index}
              transform={`translate(${center + spot.x - figure / 2} ${center + spot.y - figure * 0.75}) scale(${figure / 100})`}>
              <Circle cx={50} cy={20} r={15} fill={HEADS[index % HEADS.length]} />
              <Path
                d={BODY}
                stroke={ink}
                strokeWidth={9}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </G>
          ))}
        </Svg>
      </Pressable>
      <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, styles.center]}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
});
