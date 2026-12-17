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

import { PhotoIcon, TexteIcon, VideoIcon, type IconProps } from '@/brand/generated/icons';
import { fr } from '@/i18n/fr';
import { iconSize, radius, space, touchTarget, useTheme } from '@/theme';

import { Text } from './Text';

export type CreateKind = 'photo' | 'video' | 'text';

const OPTIONS: readonly { kind: CreateKind; label: string; icon: ComponentType<IconProps> }[] = [
  { kind: 'photo', label: fr.create.photo, icon: PhotoIcon },
  { kind: 'video', label: fr.create.video, icon: VideoIcon },
  { kind: 'text', label: fr.create.text, icon: TexteIcon },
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

const OPEN_MS = 420;
const CLOSE_MS = 220;
const STAGGER_MS = 70;
const BLUR_MAX = 55;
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
    const delay = (OPTIONS.length - 1 - index) * 0.14;
    const local = Math.min(1, Math.max(0, (progress.value - delay) / (1 - delay)));
    return {
      opacity: local,
      transform: [{ translateY: (1 - local) * (36 + index * 6) }, { scale: 0.9 + local * 0.1 }],
    };
  });
  return <Animated.View style={style}>{children}</Animated.View>;
}

/**
 * Le menu du + : l'arrière-plan se floute doucement, puis trois choix montent, « Photo », « Vidéo », « Texte ».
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
        : withTiming(1, {
            duration: OPEN_MS + STAGGER_MS * OPTIONS.length,
            easing: Easing.out(Easing.cubic),
          });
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

  const blurProps = useAnimatedProps(() => ({ intensity: Math.min(1, progress.value * 1.6) * BLUR_MAX }));
  const dimStyle = useAnimatedStyle(() => ({ opacity: Math.min(1, progress.value * 1.6) }));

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
      <Animated.View style={[styles.backdrop, styles.dim, dimStyle]} />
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
  dim: { backgroundColor: 'rgba(20, 17, 15, 0.28)' },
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
