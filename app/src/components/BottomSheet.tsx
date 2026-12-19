import { useEffect, useState, type ComponentType, type ReactNode } from 'react';
import { Keyboard, Modal, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector, GestureHandlerRootView, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useKeyboardHeight } from '@/lib/keyboard';
import type { IconProps } from '@/brand/generated/icons';
import { iconSize, radius, space, touchTarget, useTheme } from '@/theme';

import { Text } from './Text';

type BottomSheetProps = {
  visible: boolean;
  onClose: () => void;
  /** Ce que dit le lecteur d'écran sur la zone qui ferme le panneau. */
  closeLabel: string;
  children: ReactNode;
};

const OPEN_MS = 240;
const CLOSE_MS = 200;
const DISMISS_DISTANCE = 80;
// Points par seconde.
const DISMISS_VELOCITY = 900;

/**
 * Un petit panneau qui monte du bas de l'écran, par-dessus ce qu'on regardait, à la hauteur de son
 * contenu. On le ferme en touchant au-dessus, en le glissant vers le bas, ou avec le geste retour.
 * Il remonte avec le clavier quand on y écrit.
 */
export function BottomSheet({ visible, onClose, closeLabel, children }: BottomSheetProps) {
  const { colors, scheme } = useTheme();
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const keyboard = useKeyboardHeight();

  // 0 : fermé (sous l'écran) ; 1 : ouvert. drag : le doigt qui tire le panneau vers le bas.
  const progress = useSharedValue(0);
  const drag = useSharedValue(0);
  const [shown, setShown] = useState(visible);
  if (visible && !shown) setShown(true);

  useEffect(() => {
    if (visible) {
      drag.set(0);
      progress.value = reduceMotion
        ? 1
        : withTiming(1, { duration: OPEN_MS, easing: Easing.out(Easing.cubic) });
      return;
    }
    Keyboard.dismiss();
    if (reduceMotion) {
      progress.set(0);
      return;
    }
    progress.value = withTiming(0, { duration: CLOSE_MS, easing: Easing.in(Easing.quad) }, (finished) => {
      if (finished) runOnJS(setShown)(false);
    });
  }, [visible, reduceMotion, progress, drag]);

  // Tout le panneau se tire vers le bas, pas seulement la poignée. Le geste est reconnu par iOS
  // lui-même (react-native-gesture-handler) : les boutons dedans restent touchables.
  const pan = usePanGesture({
    activeOffsetY: 8,
    failOffsetX: [-24, 24],
    onUpdate: (event) => {
      'worklet';
      drag.set(Math.max(0, event.translationY));
    },
    onDeactivate: (event) => {
      'worklet';
      const pulled = drag.get();
      if (pulled > DISMISS_DISTANCE || (pulled > 12 && event.velocityY > DISMISS_VELOCITY)) {
        runOnJS(onClose)();
      } else {
        drag.set(withSpring(0, { damping: 20, stiffness: 220 }));
      }
    },
  });

  // Le panneau part de sous l'écran, quelle que soit sa hauteur.
  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - progress.value) * window.height + drag.value }],
  }));
  const backdropStyle = useAnimatedStyle(() => ({
    opacity: progress.value * Math.max(0, 1 - drag.value / 400),
  }));

  return (
    <Modal
      visible={visible || (shown && !reduceMotion)}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onClose}>
      <GestureHandlerRootView style={styles.fill}>
        <Animated.View
          pointerEvents="none"
          style={[
            styles.fill,
            { backgroundColor: scheme === 'dark' ? 'rgba(0, 0, 0, 0.55)' : 'rgba(31, 26, 23, 0.38)' },
            backdropStyle,
          ]}
        />
        <Pressable
          style={styles.fill}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={closeLabel}
        />
        <GestureDetector gesture={pan}>
          <Animated.View
            accessibilityViewIsModal
            style={[
              styles.sheet,
              {
                bottom: keyboard,
                maxHeight: window.height - keyboard - insets.top - space[6],
                paddingBottom: space[3] + (keyboard > 0 ? 0 : insets.bottom),
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
              sheetStyle,
            ]}>
            <View style={styles.grab}>
              <View style={[styles.handle, { backgroundColor: colors.border }]} />
            </View>
            {shown ? children : null}
          </Animated.View>
        </GestureDetector>
      </GestureHandlerRootView>
    </Modal>
  );
}

/** Une rangée du menu d'un panneau : une icône et ce qu'elle fait. */
export function SheetRow({
  icon: Icon,
  label,
  color,
  onPress,
}: {
  icon: ComponentType<IconProps>;
  label: string;
  color: string;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.surfaceSunken }]}>
      <Icon size={iconSize.md} color={color} />
      <Text variant="bodyStrong" style={{ color }}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { ...StyleSheet.absoluteFill },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: 0,
    overflow: 'hidden',
  },
  grab: { paddingTop: space[2], paddingBottom: space[3] },
  handle: { alignSelf: 'center', width: 40, height: 5, borderRadius: 2.5 },
  row: {
    minHeight: touchTarget + space[2],
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    paddingHorizontal: space[5],
  },
});
