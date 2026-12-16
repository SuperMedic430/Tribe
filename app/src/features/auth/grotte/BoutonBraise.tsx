import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';

import { fonts, touchTarget } from '@/theme';

import { grotte } from './couleurs';

type BoutonBraiseProps = {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  /** Ondes qui partent du bouton, pour l'appel de l'accueil. */
  ondes?: boolean;
  arret?: boolean;
  style?: ViewStyle;
};

/** Le bouton couleur braise des écrans de la grotte, avec sa lueur qui respire. */
export function BoutonBraise({ label, onPress, loading, disabled, ondes, arret, style }: BoutonBraiseProps) {
  const lueur = useState(() => new Animated.Value(0))[0];
  const onde = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    if (arret) return;
    const animations = [
      Animated.loop(
        Animated.sequence([
          Animated.timing(lueur, {
            toValue: 1,
            duration: 1600,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(lueur, {
            toValue: 0,
            duration: 1600,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ]),
      ),
      Animated.loop(
        Animated.timing(onde, {
          toValue: 1,
          duration: 2400,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ),
    ];
    animations.forEach((a) => a.start());
    return () => animations.forEach((a) => a.stop());
  }, [arret, lueur, onde]);

  const anneau = (debut: number, couleur: string) => {
    const v = Animated.modulo(Animated.add(onde, debut), 1);
    return (
      <Animated.View
        pointerEvents="none"
        style={[
          styles.anneau,
          {
            borderColor: couleur,
            opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.7, 0] }),
            transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.9] }) }],
          },
        ]}
      />
    );
  };

  return (
    <View style={[styles.cadre, style]}>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.halo,
          {
            opacity: lueur.interpolate({ inputRange: [0, 1], outputRange: [0.2, 0.55] }),
            transform: [{ scale: lueur.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] }) }],
          },
        ]}
      />
      {ondes && !arret ? (
        <>
          {anneau(0, grotte.accent)}
          {anneau(0.5, grotte.ocreJauneVif)}
        </>
      ) : null}
      <Pressable
        onPress={onPress}
        disabled={disabled || loading}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled: disabled || loading, busy: loading }}
        style={({ pressed }) => [styles.bouton, pressed && styles.presse]}>
        {loading ? (
          <ActivityIndicator color={grotte.onAccent} />
        ) : (
          <Animated.Text style={styles.texte} numberOfLines={1}>
            {label}
          </Animated.Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  cadre: { height: 56, minWidth: 200, justifyContent: 'center' },
  halo: {
    position: 'absolute',
    left: -6,
    right: -6,
    top: -6,
    bottom: -6,
    borderRadius: 999,
    backgroundColor: 'rgba(232,135,90,0.35)',
  },
  anneau: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, borderRadius: 999, borderWidth: 2 },
  bouton: {
    minHeight: Math.max(56, touchTarget),
    borderRadius: 999,
    backgroundColor: grotte.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  presse: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  texte: { fontFamily: fonts.bodySemibold, fontSize: 17, color: grotte.onAccent },
});
