import { useRef, useState } from 'react';
import {
  Animated,
  Modal,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
  type GestureResponderEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import type { CoverSource } from '@/features/profile/avatar-image';
import { clampView, coverScale, cropRect, START_VIEW, type CropView } from '@/features/profile/cover-crop';
import { fr } from '@/i18n/fr';
import { radius, space, touchTarget, useTheme } from '@/theme';

import { Avatar } from './Avatar';
import { Button } from './Button';
import { GRID_SIDE } from './PostGrid';
import { CoverName, CoverShade } from './ProfileHead';
import { Text } from './Text';

// La photo est au même endroit que sur le profil.
const SIDE = GRID_SIDE + space[2];

type Rect = { originX: number; originY: number; width: number; height: number };

type CoverCropperProps = {
  source: CoverSource;
  /** Hauteur de l'image de fond sur le profil : le cadre a exactement cette forme. */
  frameHeight: number;
  name: string;
  username: string;
  avatarUri?: string | null;
  avatarSize: number;
  saving: boolean;
  onCancel: () => void;
  onConfirm: (rect: Rect) => void;
};

function distance(event: GestureResponderEvent): number {
  const [a, b] = event.nativeEvent.touches;
  if (!a || !b) return 0;
  return Math.hypot(a.pageX - b.pageX, a.pageY - b.pageY);
}

function ZoomIcon({ plus, color }: { plus: boolean; color: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" accessible={false}>
      <Path d="M5 12 H19" stroke={color} strokeWidth={2.6} strokeLinecap="round" />
      {plus ? <Path d="M12 5 V19" stroke={color} strokeWidth={2.6} strokeLinecap="round" /> : null}
    </Svg>
  );
}

/**
 * Le choix du cadre de l'image de fond, en plein écran. Le haut reproduit le profil : le cadre a la
 * forme exacte de l'image de fond, la photo et le nom sont posés dessus comme sur la vraie page.
 * On voit donc le résultat final pendant qu'on glisse ou qu'on agrandit la photo.
 */
export function CoverCropper({
  source,
  frameHeight,
  name,
  username,
  avatarUri,
  avatarSize,
  saving,
  onCancel,
  onConfirm,
}: CoverCropperProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const frame = { width, height: frameHeight };
  const image = { width: source.width, height: source.height };
  const base = coverScale(image, frame);

  const view = useRef<CropView>(START_VIEW);
  const start = useRef<CropView>(START_VIEW);
  const pinch = useRef(0);
  const origin = useRef({ x: 0, y: 0 });
  const touches = useRef(0);
  const [x] = useState(() => new Animated.Value(0));
  const [y] = useState(() => new Animated.Value(0));
  const [zoom] = useState(() => new Animated.Value(1));

  const apply = (next: CropView) => {
    const clamped = clampView(image, frame, next);
    view.current = clamped;
    x.setValue(clamped.x);
    y.setValue(clamped.y);
    zoom.setValue(clamped.zoom);
  };

  const restart = (event: GestureResponderEvent) => {
    const list = event.nativeEvent.touches;
    start.current = view.current;
    touches.current = list.length;
    origin.current = { x: list[0]?.pageX ?? 0, y: list[0]?.pageY ?? 0 };
    pinch.current = list.length > 1 ? distance(event) : 0;
  };

  const move = (event: GestureResponderEvent) => {
    const list = event.nativeEvent.touches;
    // Un doigt de plus ou de moins : on repart de la position actuelle, sans saut.
    if (list.length !== touches.current) {
      restart(event);
      return;
    }
    if (pinch.current > 0) {
      apply({ ...start.current, zoom: (start.current.zoom * distance(event)) / pinch.current });
    } else {
      const dx = (list[0]?.pageX ?? 0) - origin.current.x;
      const dy = (list[0]?.pageY ?? 0) - origin.current.y;
      apply({ ...start.current, x: start.current.x + dx, y: start.current.y + dy });
    }
  };

  const zoomBy = (factor: number) => apply({ ...view.current, zoom: view.current.zoom * factor });

  const shown = { width: image.width * base, height: image.height * base };

  return (
    <Modal visible animationType="slide" onRequestClose={onCancel} statusBarTranslucent>
      <View
        style={[styles.root, { backgroundColor: colors.background }]}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderGrant={restart}
        onResponderMove={move}
        onResponderTerminationRequest={() => false}>
        <Animated.Image
          source={{ uri: source.uri }}
          accessible={false}
          style={[
            styles.photo,
            {
              width: shown.width,
              height: shown.height,
              left: (frame.width - shown.width) / 2,
              top: (frame.height - shown.height) / 2,
              transform: [{ translateX: x }, { translateY: y }, { scale: zoom }],
            },
          ]}
        />
        <View
          style={[styles.frame, { height: frame.height, borderColor: colors.accent }]}
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={fr.profile.cropArea}
          accessibilityActions={[
            { name: 'increment', label: fr.profile.zoomIn },
            { name: 'decrement', label: fr.profile.zoomOut },
          ]}
          onAccessibilityAction={(event) => zoomBy(event.nativeEvent.actionName === 'increment' ? 1.25 : 0.8)}
        />
        {/* Comme sur le profil : le bas de la photo assombri, le nom et le @ posés dessus. */}
        <View style={[styles.onFrame, { height: frame.height }]} pointerEvents="none">
          <CoverShade />
          <CoverName
            name={name}
            username={username}
            left={SIDE + avatarSize + 6 + space[3]}
            right={space[3]}
          />
        </View>
        <View style={[styles.below, { top: frame.height }]} pointerEvents="box-none">
          <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.background }]} />
          <View style={[styles.identity, { marginTop: -avatarSize / 2 }]} pointerEvents="none">
            <View style={[styles.avatarRing, { borderColor: colors.background }]}>
              <Avatar uri={avatarUri} name={name} size={avatarSize} />
            </View>
          </View>
          <View style={styles.tools} pointerEvents="box-none">
            <Text variant="title" accessibilityRole="header">
              {fr.profile.cropTitle}
            </Text>
            <Text tone="muted">{fr.profile.cropHint}</Text>
            <View style={styles.zoomRow}>
              {[
                { plus: false, label: fr.profile.zoomOut, factor: 0.8 },
                { plus: true, label: fr.profile.zoomIn, factor: 1.25 },
              ].map((item) => (
                <Pressable
                  key={item.label}
                  onPress={() => zoomBy(item.factor)}
                  accessibilityRole="button"
                  accessibilityLabel={item.label}
                  hitSlop={6}
                  style={({ pressed }) => [
                    styles.zoom,
                    {
                      borderColor: colors.border,
                      backgroundColor: colors.surface,
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}>
                  <ZoomIcon plus={item.plus} color={colors.text} />
                </Pressable>
              ))}
            </View>
          </View>
          <View style={[styles.actions, { paddingBottom: insets.bottom + space[4] }]}>
            <Button
              label={fr.profile.cropConfirm}
              variant="accent"
              loading={saving}
              onPress={() => onConfirm(cropRect(image, frame, view.current))}
            />
            <Button label={fr.common.cancel} variant="ghost" disabled={saving} onPress={onCancel} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: 'hidden' },
  photo: { position: 'absolute' },
  frame: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    borderBottomWidth: 2,
  },
  below: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  onFrame: { position: 'absolute', top: 0, left: 0, right: 0 },
  identity: { paddingHorizontal: SIDE },
  avatarRing: { borderWidth: 3, borderRadius: radius.pill, alignSelf: 'flex-start' },
  tools: { flex: 1, paddingHorizontal: space[4], paddingTop: space[5], gap: space[2] },
  zoomRow: { flexDirection: 'row', gap: space[3], marginTop: space[2] },
  zoom: {
    width: touchTarget,
    height: touchTarget,
    borderRadius: touchTarget / 2,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: { paddingHorizontal: space[4], gap: space[2] },
});
