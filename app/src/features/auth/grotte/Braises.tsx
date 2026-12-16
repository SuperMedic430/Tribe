import { useEffect, useMemo } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

type BraisesProps = {
  /** Centre horizontal du foyer, en px. */
  x: number;
  /** Hauteur de départ des braises, en px. */
  y: number;
  /** Largeur de la zone d'où elles partent. */
  largeur: number;
  nombre?: number;
  /** Distance de montée. */
  montee?: number;
  arret?: boolean;
};

/** Des braises qui montent du feu et s'éteignent. Décor seulement. */
export function Braises({ x, y, largeur, nombre = 10, montee = 260, arret = false }: BraisesProps) {
  const braises = useMemo(
    () =>
      Array.from({ length: nombre }, (_, i) => ({
        dx: ((i * 37) % largeur) - largeur / 2,
        derive: ((i * 23) % 60) - 30,
        duree: 2200 + (i % 4) * 600,
        decalage: (i * 410) % 3000,
        valeur: new Animated.Value(0),
      })),
    [nombre, largeur],
  );

  useEffect(() => {
    if (arret) return;
    const boucles = braises.map((b) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(b.decalage),
          Animated.timing(b.valeur, {
            toValue: 1,
            duration: b.duree,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(b.valeur, { toValue: 0, duration: 0, useNativeDriver: true }),
        ]),
      ),
    );
    boucles.forEach((boucle) => boucle.start());
    return () => boucles.forEach((boucle) => boucle.stop());
  }, [braises, arret]);

  if (arret) return null;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {braises.map((b, i) => (
        <Animated.View
          key={i}
          style={[
            styles.braise,
            {
              left: x + b.dx,
              top: y,
              opacity: b.valeur.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 1, 0] }),
              transform: [
                { translateY: b.valeur.interpolate({ inputRange: [0, 1], outputRange: [0, -montee] }) },
                { translateX: b.valeur.interpolate({ inputRange: [0, 1], outputRange: [0, b.derive] }) },
              ],
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  braise: { position: 'absolute', width: 4, height: 4, borderRadius: 2, backgroundColor: '#FFD08A' },
});
