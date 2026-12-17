import { BlurView } from 'expo-blur';
import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { useEffect, useState, type ComponentType, type ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

import { CameraIcon, EcrireIcon, type IconProps } from '@/brand/generated/icons';
import { fr } from '@/i18n/fr';
import { iconSize, pigments, radius, space, touchTarget, useTheme } from '@/theme';

import { Text } from './Text';

/** « Caméra » ouvre l'appareil photo (photo ou vidéo s'y choisissent) ; « Texte » ouvre l'écriture. */
export type CreateKind = 'photo' | 'text';

const OPTIONS: readonly { kind: CreateKind; label: string; icon: ComponentType<IconProps> }[] = [
  { kind: 'photo', label: fr.create.camera, icon: CameraIcon },
  { kind: 'text', label: fr.create.text, icon: EcrireIcon },
];

// Le menu s'ouvre juste au-dessus de la barre du bas et de son bouton +.
const MENU_OFFSET = 112;
const OPTION_WIDTH = 176;

type CreateMenuProps = {
  visible: boolean;
  onClose: () => void;
  /** Sans cette fonction, les choix sont affichés mais pas encore actifs. */
  onSelect?: (kind: CreateKind) => void;
};

// Verre translucide (Liquid Glass) quand le téléphone le permet, sinon une surface presque opaque.
function Glass({ children }: { children: ReactNode }) {
  const { colors, scheme } = useTheme();
  if (isLiquidGlassAvailable()) {
    return (
      <GlassView glassEffectStyle="regular" colorScheme={scheme} style={styles.option}>
        {children}
      </GlassView>
    );
  }
  return (
    <View
      style={[
        styles.option,
        { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 },
      ]}>
      {children}
    </View>
  );
}

// L'ouverture est quasi instantanée (JC) : le flou arrive en même temps que les choix montent.
// Les choix glissent de 0 à RISE_END ; le fond se floute de BLUR_START à 1.
const OPEN_MS = 260;
const CLOSE_MS = 180;
const RISE_END = 0.9;
const BLUR_START = 0;
const BLUR_MAX = 60;
const EMBER = 640;
const settle = Easing.out(Easing.back(1.6));
const AnimatedBlur = Animated.createAnimatedComponent(BlurView);

/** Un choix qui monte depuis le + et prend sa place, l'un après l'autre. */
function Rising({
  progress,
  index,
  children,
}: {
  progress: SharedValue<number>;
  index: number;
  children: ReactNode;
}) {
  const style = useAnimatedStyle(() => {
    // Le dernier choix (le plus près du +) part en premier.
    const delay = (OPTIONS.length - 1 - index) * 0.16;
    const rise = Math.min(1, progress.value / RISE_END);
    const local = Math.min(1, Math.max(0, (rise - delay) / (1 - delay)));
    // Un léger dépassement puis la pastille se pose : un geste doux, pas un saut.
    const eased = settle(local);
    return {
      opacity: Math.min(1, local * 1.8),
      transform: [{ translateY: (1 - eased) * (64 + index * 10) }, { scale: 0.92 + eased * 0.08 }],
    };
  });
  return <Animated.View style={style}>{children}</Animated.View>;
}

/**
 * Le menu du + : deux choix glissent vers le haut, « Caméra » et « Texte », puis l'arrière-plan
 * se floute dans la teinte de la grotte.
 */
export function CreateMenu({ visible, onClose, onSelect }: CreateMenuProps) {
  const { colors, scheme } = useTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(0);
  // Le menu reste affiché le temps de son animation de fermeture.
  const [shown, setShown] = useState(visible);
  if (visible && !shown) setShown(true);

  useEffect(() => {
    if (visible) {
      progress.value = reduceMotion
        ? 1
        : withTiming(1, { duration: OPEN_MS, easing: Easing.out(Easing.quad) });
      return;
    }
    if (reduceMotion) {
      progress.value = 0;
      return;
    }
    progress.value = withTiming(0, { duration: CLOSE_MS, easing: Easing.in(Easing.quad) }, (finished) => {
      if (finished) runOnJS(setShown)(false);
    });
  }, [visible, reduceMotion, progress]);

  // Le flou arrive après les choix ; à la fermeture, il part en premier.
  const blurProps = useAnimatedProps(() => ({
    intensity: Math.max(0, (progress.value - BLUR_START) / (1 - BLUR_START)) * BLUR_MAX,
  }));
  const dimStyle = useAnimatedStyle(() => ({
    opacity: Math.max(0, (progress.value - BLUR_START) / (1 - BLUR_START)),
  }));

  return (
    <Modal
      visible={visible || (shown && !reduceMotion)}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onClose}>
      <AnimatedBlur
        animatedProps={blurProps}
        tint={scheme === 'dark' ? 'dark' : 'light'}
        blurMethod="dimezisBlurViewSdk31Plus"
        style={styles.backdrop}
      />
      {/* La teinte de la grotte : charbon la nuit, calcaire le jour, une braise d'ocre près du +. */}
      <Animated.View style={[styles.backdrop, dimStyle]} pointerEvents="none">
        <View
          style={[
            styles.backdrop,
            { backgroundColor: scheme === 'dark' ? 'rgba(31, 26, 23, 0.55)' : 'rgba(228, 214, 190, 0.45)' },
          ]}
        />
        <Svg style={styles.ember} width={EMBER} height={EMBER}>
          <Defs>
            <RadialGradient id="braise" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={pigments.ocreRouge} stopOpacity={0.32} />
              <Stop offset="1" stopColor={pigments.ocreRouge} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx={EMBER / 2} cy={EMBER / 2} r={EMBER / 2} fill="url(#braise)" />
        </Svg>
      </Animated.View>
      <Pressable
        style={styles.backdrop}
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel={fr.create.close}
      />
      <View
        style={[styles.sheet, { paddingBottom: insets.bottom + MENU_OFFSET }]}
        pointerEvents="box-none"
        accessibilityViewIsModal>
        {OPTIONS.map(({ kind, label, icon: Icon }, index) => {
          const enabled = onSelect !== undefined;
          return (
            <Rising key={kind} progress={progress} index={index}>
              <Pressable
                disabled={!enabled}
                onPress={() => {
                  onClose();
                  onSelect?.(kind);
                }}
                accessibilityRole="button"
                accessibilityLabel={label}
                accessibilityState={{ disabled: !enabled }}
                accessibilityHint={enabled ? undefined : fr.create.soon}
                style={({ pressed }) => ({
                  opacity: pressed ? 0.8 : 1,
                  transform: [{ scale: pressed ? 0.98 : 1 }],
                })}>
                <Glass>
                  <View style={[styles.iconBadge, { backgroundColor: colors.accent }]}>
                    <Icon size={iconSize.lg} color={colors.onAccent} />
                  </View>
                  <Text variant="heading" style={styles.optionLabel}>
                    {label}
                  </Text>
                  {enabled ? null : (
                    <Text variant="caption" tone="muted">
                      {fr.create.soon}
                    </Text>
                  )}
                </Glass>
              </Pressable>
            </Rising>
          );
        })}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFill },
  ember: { position: 'absolute', alignSelf: 'center', bottom: -EMBER / 2 },
  // Des choix courts, centrés au-dessus du + : un mot et une icône bien visible.
  sheet: { flex: 1, justifyContent: 'flex-end', alignItems: 'center', gap: space[3] },
  option: {
    width: OPTION_WIDTH,
    minHeight: touchTarget + space[4],
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    paddingLeft: space[2],
    paddingRight: space[5],
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  iconBadge: {
    width: touchTarget,
    height: touchTarget,
    borderRadius: touchTarget / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionLabel: { flexShrink: 1 },
});
