import { type ReactNode, useEffect, useMemo, useState } from 'react';
import { Animated, Easing, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, Ellipse, G, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import { Braises } from './Braises';
import { grotte } from './couleurs';

/** Les six places autour du feu, depuis son pied : décalage x du coin gauche, décalage y du haut. */
const PLACES = [
  [-137, -38],
  [-103, -90],
  [-59, -134],
  [27, -134],
  [71, -90],
  [105, -38],
] as const;
/** Ordre dans lequel les personnes s'allument : du milieu vers les côtés. */
const ORDRE = [2, 3, 1, 4, 0, 5];
const HUMAIN = { largeur: 34, hauteur: 44 };
const FEU = { largeur: 80, hauteur: 90 };

type ParoiProps = {
  /** Combien de personnes sont allumées autour du feu (0 à 6). */
  allumes: number;
  /** Le feu au-dessus du contenu (écran du code, pour rester visible malgré le clavier). */
  feuEnHaut?: boolean;
  /** Le feu s'embrase et la tribu danse : le code est complet. */
  embrase?: boolean;
  arret?: boolean;
  children?: ReactNode;
};

/** L'intérieur de la grotte : la paroi peinte, le feu et la tribu autour. */
export function Paroi({ allumes, feuEnHaut = false, embrase = false, arret = false, children }: ParoiProps) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const piedEnBas = height * 0.874;
  const piedEnHaut = insets.top + 190;
  const decalage = feuEnHaut ? piedEnHaut - piedEnBas : 0;
  const centre = width / 2;

  const position = useState(() => new Animated.Value(decalage))[0];
  const echelle = useState(() => new Animated.Value(0.8))[0];
  const flamme = useState(() => new Animated.Value(0))[0];
  const vacille = useState(() => new Animated.Value(0))[0];
  const danse = useState(() => new Animated.Value(0))[0];
  const places = useMemo(() => PLACES.map(([dx, dy]) => ({ dx, dy, lumiere: new Animated.Value(0) })), []);

  useEffect(() => {
    Animated.timing(position, {
      toValue: decalage,
      duration: arret ? 0 : 900,
      easing: Easing.bezier(0.3, 0, 0.2, 1),
      useNativeDriver: true,
    }).start();
  }, [decalage, arret, position]);

  useEffect(() => {
    const cible = embrase ? 1.6 : feuEnHaut ? 0.7 + allumes * 0.1 : 0.8;
    Animated.spring(echelle, { toValue: cible, friction: 4, tension: 80, useNativeDriver: true }).start();
    places.forEach(({ lumiere }, i) => {
      Animated.timing(lumiere, {
        toValue: ORDRE.indexOf(i) < allumes ? 1 : 0,
        duration: arret ? 0 : 450,
        useNativeDriver: true,
      }).start();
    });
  }, [allumes, embrase, feuEnHaut, arret, echelle, places]);

  useEffect(() => {
    if (arret) return;
    const aller = (v: Animated.Value, duree: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(v, {
            toValue: 1,
            duration: duree,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(v, {
            toValue: 0,
            duration: duree,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ]),
      );
    const boucles = [aller(flamme, 450), aller(vacille, 850), aller(danse, 260)];
    boucles.forEach((b) => b.start());
    return () => boucles.forEach((b) => b.stop());
  }, [arret, flamme, vacille, danse]);

  const flammeStyle = (amplitude: number) => ({
    transform: [
      { translateY: FEU.hauteur / 2 },
      { scaleY: flamme.interpolate({ inputRange: [0, 1], outputRange: [1 - amplitude, 1 + amplitude] }) },
      { translateY: -FEU.hauteur / 2 },
    ],
  });

  return (
    <View style={[styles.racine, { backgroundColor: grotte.fond }]}>
      <Svg width={width} height={height} style={StyleSheet.absoluteFill} pointerEvents="none">
        <Defs>
          <RadialGradient id="paroi" cx="50%" cy="88%" rx="120%" ry="70%">
            <Stop offset="0" stopColor="#4A2A1A" />
            <Stop offset="0.38" stopColor="#2A1A12" />
            <Stop offset="0.7" stopColor="#17110D" />
            <Stop offset="1" stopColor="#100C0A" />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width={width} height={height} fill="url(#paroi)" />
        <G
          opacity={feuEnHaut ? 0.12 : 0.38}
          fill="none"
          stroke={grotte.peinture}
          strokeWidth={3.2}
          strokeLinecap="round"
          strokeLinejoin="round">
          <Circle cx={46} cy={118} r={5} fill={grotte.peinture} stroke="none" />
          <Path d="M46 124 L46 146 M34 130 L58 128 M46 146 L38 162 M46 146 L54 162" />
          <Circle cx={78} cy={122} r={5} fill={grotte.peinture} stroke="none" />
          <Path d="M78 128 L78 150 M66 132 L90 136 M78 150 L70 166 M78 150 L86 166" />
          <Path
            d={`M${width - 98} ${height * 0.123} c12 -12 34 -12 44 0 c8 8 14 8 20 2 m-56 2 l-4 18 m16 -16 l-2 18 m20 -18 l2 18 m14 -18 l4 16 m-12 -20 l10 -8`}
          />
          <Path
            d={`M${width - 60} ${height * 0.88} c-6 -14 -2 -30 4 -38 m4 36 c-2 -18 2 -34 8 -40 m0 42 c2 -14 6 -26 12 -30`}
          />
          <Path d={`M40 ${height * 0.9} c10 -10 26 -10 30 2 c4 12 -10 20 -20 12 c-8 -6 -2 -16 6 -14`} />
        </G>
      </Svg>

      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, { transform: [{ translateY: position }] }]}>
        <Animated.View
          style={[
            styles.lueur,
            {
              left: centre - 260,
              top: piedEnBas - 130,
              opacity: vacille.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }),
            },
          ]}>
          <Svg width={520} height={420}>
            <Defs>
              <RadialGradient id="lueur" cx="50%" cy="50%" rx="50%" ry="50%">
                <Stop offset="0" stopColor="#E8875A" stopOpacity={0.42} />
                <Stop offset="0.4" stopColor="#A0452E" stopOpacity={0.18} />
                <Stop offset="0.7" stopColor="#A0452E" stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Ellipse cx={260} cy={210} rx={260} ry={210} fill="url(#lueur)" />
          </Svg>
        </Animated.View>

        {places.map(({ dx, dy, lumiere }, i) => (
          <Animated.View
            key={i}
            style={{
              position: 'absolute',
              left: centre + dx,
              top: piedEnBas + dy,
              width: HUMAIN.largeur,
              height: HUMAIN.hauteur,
              opacity: lumiere.interpolate({ inputRange: [0, 1], outputRange: [0.22, 1] }),
              transform: embrase
                ? [
                    {
                      rotate: danse.interpolate({
                        inputRange: [0, 1],
                        outputRange: [i % 2 ? '-7deg' : '7deg', i % 2 ? '7deg' : '-7deg'],
                      }),
                    },
                  ]
                : [],
            }}>
            <Svg width={HUMAIN.largeur} height={HUMAIN.hauteur} viewBox="20 0 160 200">
              <Circle cx={100} cy={40} r={19} fill={grotte.braise} />
              <Path
                d="M42 82 C78 72 122 72 158 80 M100 84 C97 112 103 140 100 170"
                stroke={grotte.kaolin}
                strokeWidth={22}
                strokeLinecap="round"
                fill="none"
              />
            </Svg>
          </Animated.View>
        ))}

        <Animated.View
          style={{
            position: 'absolute',
            left: centre - FEU.largeur / 2,
            top: piedEnBas - FEU.hauteur,
            width: FEU.largeur,
            height: FEU.hauteur,
            transform: [
              { translateY: FEU.hauteur / 2 },
              { scale: echelle },
              { translateY: -FEU.hauteur / 2 },
            ],
          }}>
          <Animated.View style={[StyleSheet.absoluteFill, flammeStyle(0.12)]}>
            <Svg width={FEU.largeur} height={FEU.hauteur}>
              <Path
                d="M40 4 C54 26 66 40 62 62 C60 76 50 84 40 84 C30 84 20 76 18 62 C14 40 28 30 40 4 Z"
                fill="#C8963E"
              />
            </Svg>
          </Animated.View>
          <Animated.View style={[StyleSheet.absoluteFill, flammeStyle(0.18)]}>
            <Svg width={FEU.largeur} height={FEU.hauteur}>
              <Path
                d="M40 26 C50 42 56 52 52 66 C50 76 46 82 40 82 C34 82 28 76 28 66 C26 52 32 44 40 26 Z"
                fill={grotte.braise}
              />
            </Svg>
          </Animated.View>
          <Animated.View style={[StyleSheet.absoluteFill, flammeStyle(0.24)]}>
            <Svg width={FEU.largeur} height={FEU.hauteur}>
              <Path
                d="M40 50 C46 58 48 66 46 72 C45 78 43 82 40 82 C37 82 35 78 34 72 C33 66 35 60 40 50 Z"
                fill="#FFE2A8"
              />
            </Svg>
          </Animated.View>
          <Svg width={FEU.largeur} height={FEU.hauteur} style={StyleSheet.absoluteFill}>
            <Path d="M10 86 L70 78 M12 78 L68 88" stroke="#4A2A1A" strokeWidth={7} strokeLinecap="round" />
          </Svg>
        </Animated.View>

        <Braises x={centre} y={piedEnBas - 48} largeur={90} nombre={embrase ? 16 : 10} arret={arret} />
      </Animated.View>

      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  racine: { flex: 1, overflow: 'hidden' },
  lueur: { position: 'absolute', width: 520, height: 420 },
});
