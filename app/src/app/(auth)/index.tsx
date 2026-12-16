import { Image } from 'expo-image';
import { useFocusEffect, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, Ellipse, Path, RadialGradient, Stop } from 'react-native-svg';

import { Braises } from '@/features/auth/grotte/Braises';
import { BoutonBraise } from '@/features/auth/grotte/BoutonBraise';
import { grotte } from '@/features/auth/grotte/couleurs';
import { useMouvementReduit } from '@/features/auth/grotte/useMouvementReduit';
import { fr } from '@/i18n/fr';
import { fonts } from '@/theme';

const images = {
  ciel: require('../../../assets/grotte/ciel.webp'),
  montagne: require('../../../assets/grotte/montagne.webp'),
  rocheG: require('../../../assets/grotte/roche-g.webp'),
  rocheD: require('../../../assets/grotte/roche-d.webp'),
  avant: require('../../../assets/grotte/avant.webp'),
  logo: require('../../../assets/brand/tribu-logo-clair.png'),
};

// Le décor est une peinture en 16:9. L'entrée de la grotte est au point (65,5 % ; 52 %) de la peinture :
// on la place au centre de l'écran, un peu sous la moitié, là où se trouve le bouton.
const ENTREE = { x: 0.655, y: 0.52 };
const LOGO_RATIO = 500 / 208;
const PLONGEE_MS = 2500;

/** L'accueil : on arrive devant la grotte, on appuie sur Se connecter et on y entre. */
export default function WelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const reduit = useMouvementReduit();
  const [plonge, setPlonge] = useState(false);

  // Mesures : tout se règle sur la taille de l'écran (maquette faite sur 390 × 844).
  const k = width / 390;
  const decorH = height * 1.1;
  const decorW = (decorH * 16) / 9;
  const decor = {
    left: width / 2 - ENTREE.x * decorW,
    top: height * 0.557 - ENTREE.y * decorH,
    width: decorW,
    height: decorH,
  };
  const ancre = { x: decor.left + ENTREE.x * decorW, y: decor.top + ENTREE.y * decorH };

  const arrivee = useState(() => new Animated.Value(0))[0];
  const souffle = useState(() => new Animated.Value(0))[0];
  const plongee = useState(() => new Animated.Value(0))[0];

  const rejouerArrivee = useCallback(() => {
    plongee.setValue(0);
    setPlonge(false);
    if (reduit) {
      arrivee.setValue(1);
      return;
    }
    arrivee.setValue(0);
    Animated.timing(arrivee, {
      toValue: 1,
      duration: 3200,
      easing: Easing.bezier(0.2, 0.7, 0.2, 1),
      useNativeDriver: true,
    }).start();
  }, [arrivee, plongee, reduit]);

  // Revenir sur l'accueil (bouton retour) rouvre la grotte depuis le début.
  useFocusEffect(rejouerArrivee);

  useEffect(() => {
    if (reduit) return;
    const boucle = Animated.loop(
      Animated.sequence([
        Animated.timing(souffle, {
          toValue: 1,
          duration: 9000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(souffle, {
          toValue: 0,
          duration: 9000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    boucle.start();
    return () => boucle.stop();
  }, [reduit, souffle]);

  const entrer = () => {
    if (plonge) return;
    if (reduit) {
      router.push('/courriel');
      return;
    }
    setPlonge(true);
    Animated.timing(plongee, {
      toValue: 1,
      duration: PLONGEE_MS,
      easing: Easing.bezier(0.55, 0, 0.75, 0.2),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) router.push('/courriel');
    });
  };

  // Le zoom se fait autour de l'entrée de la grotte.
  const autourEntree = (echelle: Animated.AnimatedNode) => ({
    transformOrigin: [ancre.x, ancre.y, 0],
    transform: [{ scale: echelle }],
  });
  const echelleDecor = Animated.multiply(
    Animated.add(
      arrivee.interpolate({ inputRange: [0, 1], outputRange: [1.18, 1] }),
      souffle.interpolate({ inputRange: [0, 1], outputRange: [0, 0.03] }),
    ),
    plongee.interpolate({ inputRange: [0, 0.12, 1], outputRange: [1, 1, 7.5] }),
  );
  const echelleCiel = Animated.multiply(
    arrivee.interpolate({ inputRange: [0, 1], outputRange: [1.08, 1] }),
    plongee.interpolate({ inputRange: [0, 0.12, 1], outputRange: [1, 1, 1.8] }),
  );
  const apparait = (debut: number) => ({
    opacity: Animated.multiply(
      arrivee.interpolate({ inputRange: [debut, debut + 0.3], outputRange: [0, 1], extrapolate: 'clamp' }),
      plongee.interpolate({ inputRange: [0, 0.25], outputRange: [1, 0], extrapolate: 'clamp' }),
    ),
    transform: [
      {
        translateY: arrivee.interpolate({
          inputRange: [debut, debut + 0.3],
          outputRange: [18, 0],
          extrapolate: 'clamp',
        }),
      },
    ],
  });
  const rocheHors = (sens: 1 | -1) => ({
    transform: [
      {
        translateX: plongee.interpolate({
          inputRange: [0.05, 0.6],
          outputRange: [0, 360 * k * sens],
          extrapolate: 'clamp',
        }),
      },
      {
        translateY: plongee.interpolate({
          inputRange: [0.05, 0.6],
          outputRange: [0, 60 * k],
          extrapolate: 'clamp',
        }),
      },
      {
        rotate: plongee.interpolate({
          inputRange: [0.05, 0.6],
          outputRange: ['0deg', `${14 * sens}deg`],
          extrapolate: 'clamp',
        }),
      },
    ],
  });
  const avantH = (900 * k * 748) / 2016;

  return (
    <View style={styles.racine}>
      <StatusBar style="light" />
      <Animated.View style={[StyleSheet.absoluteFill, autourEntree(echelleCiel)]}>
        <Image source={images.ciel} style={[styles.absolu, decor]} contentFit="fill" />
      </Animated.View>

      <Animated.View style={[StyleSheet.absoluteFill, autourEntree(echelleDecor)]} pointerEvents="none">
        <View
          style={[
            styles.absolu,
            {
              left: decor.left + 0.56 * decorW,
              top: decor.top + 0.18 * decorH,
              width: 0.2 * decorW,
              height: 0.66 * decorH,
              backgroundColor: '#1A100B',
            },
          ]}
        />
        <Svg
          width={300}
          height={200}
          style={[styles.absolu, { left: ancre.x - 150, top: decor.top + 0.72 * decorH }]}>
          <Defs>
            <RadialGradient id="feu" cx="50%" cy="50%" rx="50%" ry="50%">
              <Stop offset="0" stopColor="#F09654" stopOpacity={0.85} />
              <Stop offset="0.4" stopColor="#BE542C" stopOpacity={0.4} />
              <Stop offset="0.7" stopColor="#A0452E" stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Ellipse cx={150} cy={100} rx={150} ry={100} fill="url(#feu)" />
        </Svg>
        <Image source={images.montagne} style={[styles.absolu, decor]} contentFit="fill" />
      </Animated.View>

      <Oiseaux largeur={width} haut={insets.top + 40} arret={reduit} />

      <Animated.View
        style={[styles.absolu, { left: -120 * k, top: height * 0.664 }, rocheHors(-1)]}
        pointerEvents="none">
        <Image
          source={images.rocheG}
          style={{ width: 300 * k, height: 300 * k * 0.753 }}
          contentFit="contain"
        />
      </Animated.View>
      <Animated.View
        style={[styles.absolu, { left: 230 * k, top: height * 0.64 }, rocheHors(1)]}
        pointerEvents="none">
        <Image
          source={images.rocheD}
          style={{ width: 290 * k, height: 290 * k * 0.867 }}
          contentFit="contain"
        />
      </Animated.View>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.absolu,
          { left: -255 * k, top: height - avantH * 0.82 },
          {
            transform: [
              {
                translateY: plongee.interpolate({
                  inputRange: [0.1, 0.85],
                  outputRange: [0, 420],
                  extrapolate: 'clamp',
                }),
              },
              {
                scale: plongee.interpolate({
                  inputRange: [0.1, 0.85],
                  outputRange: [1, 1.9],
                  extrapolate: 'clamp',
                }),
              },
            ],
          },
        ]}>
        <Image source={images.avant} style={{ width: 900 * k, height: avantH }} contentFit="contain" />
      </Animated.View>

      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, apparait(0)]}>
        <Braises
          x={ancre.x}
          y={height * 0.82}
          largeur={120}
          nombre={12}
          montee={300}
          arret={reduit || plonge}
        />
      </Animated.View>

      <View
        pointerEvents="box-none"
        style={[styles.absolu, styles.centre, { top: height * 0.263, left: 0, right: 0 }]}>
        <Animated.View style={apparait(0.06)}>
          <Image
            source={images.logo}
            style={{ width: 132, height: 132 / LOGO_RATIO }}
            contentFit="contain"
            accessibilityRole="image"
            accessibilityLabel="Tribu"
          />
        </Animated.View>
        <Animated.Text accessibilityRole="header" style={[styles.titre, apparait(0.15)]}>
          {fr.welcome.title}
        </Animated.Text>
        <Animated.Text style={[styles.valeur, apparait(0.25)]}>{fr.welcome.body}</Animated.Text>
      </View>

      <Animated.View
        style={[
          styles.absolu,
          styles.centre,
          { top: height * 0.531, left: 0, right: 0 },
          {
            opacity: plongee.interpolate({ inputRange: [0, 0.3], outputRange: [1, 0], extrapolate: 'clamp' }),
            transform: [
              {
                scale: plongee.interpolate({
                  inputRange: [0, 0.3],
                  outputRange: [1, 1.15],
                  extrapolate: 'clamp',
                }),
              },
            ],
          },
        ]}>
        <BoutonBraise
          label={fr.welcome.enter}
          onPress={entrer}
          ondes
          arret={reduit || plonge}
          style={{ width: 200 }}
        />
      </Animated.View>

      <Animated.View style={[styles.absolu, styles.legal, { bottom: insets.bottom + 18 }, apparait(0.3)]}>
        <Text style={styles.legalTexte}>
          {fr.welcome.acceptBefore}
          <Text
            style={styles.lien}
            accessibilityRole="link"
            onPress={() =>
              router.push({ pathname: '/legal/[document]', params: { document: 'conditions' } })
            }>
            {fr.welcome.acceptTerms}
          </Text>
          {fr.welcome.acceptBetween}
          <Text
            style={styles.lien}
            accessibilityRole="link"
            onPress={() =>
              router.push({ pathname: '/legal/[document]', params: { document: 'confidentialite' } })
            }>
            {fr.welcome.acceptPrivacy}
          </Text>
          {fr.welcome.acceptAfter}
        </Text>
      </Animated.View>

      <Animated.View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          {
            backgroundColor: grotte.fond,
            opacity: plongee.interpolate({ inputRange: [0.8, 1], outputRange: [0, 1], extrapolate: 'clamp' }),
          },
        ]}
      />
    </View>
  );
}

/** Trois oiseaux qui traversent le ciel, en boucle. */
function Oiseaux({ largeur, haut, arret }: { largeur: number; haut: number; arret: boolean }) {
  const vols = useState(() => [
    { v: new Animated.Value(0), duree: 14000, y: 0, taille: 26, decalage: 0 },
    { v: new Animated.Value(0), duree: 17000, y: 30, taille: 20, decalage: 0.35 },
    { v: new Animated.Value(0), duree: 12000, y: 14, taille: 16, decalage: 0.7 },
  ])[0];

  useEffect(() => {
    if (arret) return;
    const boucles = vols.map((o) => {
      o.v.setValue(o.decalage);
      return Animated.loop(
        Animated.sequence([
          Animated.timing(o.v, {
            toValue: 1,
            duration: o.duree * (1 - o.decalage),
            easing: Easing.linear,
            useNativeDriver: true,
          }),
          Animated.timing(o.v, { toValue: 0, duration: 0, useNativeDriver: true }),
          Animated.timing(o.v, {
            toValue: o.decalage,
            duration: o.duree * o.decalage,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
        ]),
      );
    });
    boucles.forEach((b) => b.start());
    return () => boucles.forEach((b) => b.stop());
  }, [arret, vols]);

  if (arret) return null;
  return (
    <View pointerEvents="none" style={[styles.absolu, { top: haut, left: 0, width: largeur, height: 60 }]}>
      {vols.map((o, i) => (
        <Animated.View
          key={i}
          style={[
            styles.absolu,
            {
              top: o.y,
              transform: [
                { translateX: o.v.interpolate({ inputRange: [0, 1], outputRange: [-80, largeur + 80] }) },
              ],
            },
          ]}>
          <Svg width={o.taille} height={o.taille * 0.55} viewBox="0 0 26 14">
            <Path
              d="M2 8 Q7 2 13 8 Q19 2 24 8"
              fill="none"
              stroke="#6B4A38"
              strokeWidth={2.6}
              strokeLinecap="round"
            />
          </Svg>
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  racine: { flex: 1, backgroundColor: grotte.fond, overflow: 'hidden' },
  absolu: { position: 'absolute' },
  centre: { alignItems: 'center', gap: 10 },
  titre: {
    fontFamily: fonts.display,
    fontSize: 27,
    lineHeight: 30,
    color: grotte.kaolin,
    textAlign: 'center',
    marginTop: 2,
  },
  valeur: {
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
    color: '#E4D6BE',
    textAlign: 'center',
  },
  legal: { left: 28, right: 28 },
  legalTexte: {
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 18,
    color: grotte.kaolin,
    textAlign: 'center',
  },
  lien: { textDecorationLine: 'underline', fontFamily: fonts.bodyMedium },
});
