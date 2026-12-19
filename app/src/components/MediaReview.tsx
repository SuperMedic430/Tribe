import { Image } from 'expo-image';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Animated,
  FlatList,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { MAX_PHOTOS, type DraftMedia } from '@/features/posts/rules';
import { fr } from '@/i18n/fr';
import { radius, space, useTheme } from '@/theme';

import { Text } from './Text';

// L'écran « Studio » après la photo : la grande photo (on glisse pour passer à la suivante), avec
// Reprendre et Retirer dessus, puis les vignettes toujours visibles en bas. On maintient une
// vignette pour la déplacer ; + ajoute une photo. Rien ne demande de défiler, même sur l'iPhone Duo.

const THUMB = 64;
const GAP = space[2];
const STEP = THUMB + GAP;
const LIGHT = '#F6EFE3';

type Glyph = 'retake' | 'remove' | 'plus';

function Icon({ name, size, color }: { name: Glyph; size: number; color: string }) {
  const d = {
    retake: 'M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4',
    remove: 'M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12',
    plus: 'M12 5v14M5 12h14',
  }[name];
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d={d} stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function Chip({
  icon,
  label,
  onPress,
  disabled,
}: {
  icon: Glyph;
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      style={({ pressed }) => [styles.chip, { opacity: disabled ? 0.5 : pressed ? 0.8 : 1 }]}>
      <Icon name={icon} size={16} color={LIGHT} />
      <Text variant="caption" style={styles.chipLabel}>
        {label}
      </Text>
    </Pressable>
  );
}

type MediaReviewProps = {
  media: DraftMedia[];
  selected: number;
  onSelect: (index: number) => void;
  /** Reprendre la photo affichée (ou la vidéo). */
  onRetake: (slot: number) => void;
  /** Retirer la photo affichée. Absent pour une vidéo. */
  onRemove?: (slot: number) => void;
  /** Déplacer une photo dans le carrousel. Absent pour une vidéo. */
  onMove?: (from: number, to: number) => void;
  /** Ajouter une photo. Absent pour une vidéo. */
  onAdd?: () => void;
  disabled: boolean;
  /** Cache les vignettes pour laisser la place à la photo (clavier ouvert). */
  compact?: boolean;
  /** Le rendu d'une vidéo (lecteur), à la taille donnée. */
  renderVideo: (item: DraftMedia, size: { width: number; height: number }) => ReactNode;
};

export function MediaReview({
  media,
  selected,
  onSelect,
  onRetake,
  onRemove,
  onMove,
  onAdd,
  disabled,
  compact = false,
  renderVideo,
}: MediaReviewProps) {
  const { colors } = useTheme();
  const [area, setArea] = useState({ width: 0, height: 0 });
  const list = useRef<FlatList<DraftMedia>>(null);
  const shown = Math.min(selected, media.length - 1);
  const current = media[shown];

  // Une vignette touchée (ou une photo ajoutée) amène la grande photo à sa place.
  useEffect(() => {
    if (area.width > 0 && shown >= 0)
      list.current?.scrollToOffset({ offset: shown * area.width, animated: true });
  }, [shown, area.width]);

  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    if (width !== area.width || height !== area.height) setArea({ width, height });
  };

  const onSwipeEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (area.width === 0) return;
    const index = Math.round(event.nativeEvent.contentOffset.x / area.width);
    if (index !== shown && index >= 0 && index < media.length) onSelect(index);
  };

  return (
    <View style={styles.root}>
      <View style={styles.stage} onLayout={onLayout}>
        {area.width > 0 ? (
          <FlatList
            ref={list}
            data={media}
            keyExtractor={(item) => String(item.slot)}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={onSwipeEnd}
            getItemLayout={(_, index) => ({ length: area.width, offset: area.width * index, index })}
            initialScrollIndex={Math.max(0, shown)}
            renderItem={({ item, index }) => (
              <View
                style={[
                  styles.page,
                  { width: area.width, height: area.height, backgroundColor: colors.surfaceSunken },
                ]}>
                {item.kind === 'video' ? (
                  renderVideo(item, area)
                ) : (
                  <Image
                    source={{ uri: item.uri }}
                    style={{ width: area.width, height: area.height }}
                    contentFit="contain"
                    accessibilityLabel={fr.post.photo(index + 1, media.length)}
                  />
                )}
              </View>
            )}
          />
        ) : null}

        {current ? (
          <View style={styles.overlay} pointerEvents="box-none">
            <View style={styles.chips} pointerEvents="box-none">
              <Chip
                icon="retake"
                label={fr.camera.retake}
                onPress={() => onRetake(current.slot)}
                disabled={disabled}
              />
              {onRemove ? (
                <Chip
                  icon="remove"
                  label={fr.compose.remove}
                  onPress={() => onRemove(current.slot)}
                  disabled={disabled}
                />
              ) : null}
            </View>
            {media.length > 1 ? (
              <View style={styles.counter}>
                <Text variant="caption" style={styles.chipLabel}>
                  {`${shown + 1} / ${media.length}`}
                </Text>
              </View>
            ) : null}
          </View>
        ) : null}
      </View>

      {onMove && !compact ? (
        <Strip
          media={media}
          shown={shown}
          onSelect={onSelect}
          onMove={onMove}
          onAdd={onAdd}
          disabled={disabled}
        />
      ) : null}
    </View>
  );
}

type DragBox = { index: number | null; count: number; onMove: (from: number, to: number) => void };

type DragState = {
  box: { current: DragBox };
  shift: Animated.Value;
  onLift: (index: number | null) => void;
  onTarget: (index: number | null) => void;
};

/** Le geste de déplacement d'une vignette : suit le doigt, puis la pose à la place la plus proche. */
function dragResponder({ box, shift, onLift, onTarget }: DragState) {
  const drop = (dx: number) => {
    const from = box.current.index;
    box.current.index = null;
    onLift(null);
    onTarget(null);
    shift.setValue(0);
    if (from === null) return;
    const to = Math.max(0, Math.min(box.current.count - 1, from + Math.round(dx / STEP)));
    if (to !== from) box.current.onMove(from, to);
  };
  return PanResponder.create({
    onStartShouldSetPanResponderCapture: () => box.current.index !== null,
    onMoveShouldSetPanResponderCapture: () => box.current.index !== null,
    onPanResponderMove: (_, gesture) => {
      shift.setValue(gesture.dx);
      if (box.current.index !== null) onTarget(box.current.index + Math.round(gesture.dx / STEP));
    },
    onPanResponderRelease: (_, gesture) => drop(gesture.dx),
    onPanResponderTerminate: (_, gesture) => drop(gesture.dx),
  });
}

/** Les vignettes : touche pour voir, maintiens et glisse pour déplacer, + pour ajouter. */
function Strip({
  media,
  shown,
  onSelect,
  onMove,
  onAdd,
  disabled,
}: {
  media: DraftMedia[];
  shown: number;
  onSelect: (index: number) => void;
  onMove: (from: number, to: number) => void;
  onAdd?: () => void;
  disabled: boolean;
}) {
  const { colors } = useTheme();
  const [dragging, setDragging] = useState<number | null>(null);
  const [target, setTarget] = useState<number | null>(null);
  const [shift] = useState(() => new Animated.Value(0));
  // L'état du geste vit hors du rendu : les gestionnaires, créés une fois, le lisent et l'écrivent.
  const box = useRef<DragBox>({ index: null, count: media.length, onMove });
  useEffect(() => {
    box.current.count = media.length;
    box.current.onMove = onMove;
  });
  // Le geste ne lit la boîte que dans ses gestionnaires, jamais pendant le rendu.
  // eslint-disable-next-line react-hooks/refs
  const [responder] = useState(() => dragResponder({ box, shift, onLift: setDragging, onTarget: setTarget }));

  return (
    <View style={styles.stripBlock}>
      <ScrollView
        horizontal
        scrollEnabled={dragging === null}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.strip}
        {...responder.panHandlers}>
        {media.map((item, index) => {
          const active = index === shown;
          const lifted = index === dragging;
          return (
            <Animated.View
              key={item.slot}
              style={[
                styles.thumb,
                lifted && { zIndex: 2, transform: [{ translateX: shift }, { scale: 1.08 }] },
                target !== null && !lifted && index === target && styles.dropTarget,
              ]}>
              <Pressable
                onPress={() => onSelect(index)}
                onLongPress={() => {
                  if (disabled || media.length < 2) return;
                  box.current.index = index;
                  setDragging(index);
                  onSelect(index);
                }}
                delayLongPress={250}
                accessibilityRole="button"
                accessibilityLabel={fr.post.photo(index + 1, media.length)}
                accessibilityHint={media.length > 1 ? fr.compose.moveHint : undefined}
                accessibilityState={{ selected: active }}
                accessibilityActions={[
                  { name: 'increment', label: fr.compose.moveRight },
                  { name: 'decrement', label: fr.compose.moveLeft },
                ]}
                onAccessibilityAction={(event) =>
                  onMove(index, index + (event.nativeEvent.actionName === 'increment' ? 1 : -1))
                }>
                <Image
                  source={{ uri: item.uri }}
                  style={[
                    styles.thumbImage,
                    { borderColor: active ? colors.accent : colors.border, borderWidth: active ? 3 : 1.5 },
                  ]}
                  contentFit="cover"
                />
                <View
                  style={[styles.badge, { backgroundColor: active ? colors.accent : 'rgba(20,17,15,0.65)' }]}>
                  <Text
                    variant="label"
                    style={[styles.badgeText, { color: active ? colors.onAccent : LIGHT }]}>
                    {index + 1}
                  </Text>
                </View>
              </Pressable>
            </Animated.View>
          );
        })}
        {onAdd && media.length < MAX_PHOTOS ? (
          <Pressable
            onPress={onAdd}
            disabled={disabled}
            accessibilityRole="button"
            accessibilityLabel={fr.camera.addAnother}
            style={[styles.add, { borderColor: colors.border }]}>
            <Icon name="plus" size={22} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </ScrollView>
      <Text variant="caption" tone="muted" style={styles.hint}>
        {media.length > 1 ? fr.compose.moveHint : fr.compose.photoCount(media.length, MAX_PHOTOS)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, gap: space[2] },
  stage: { flex: 1, borderRadius: radius.lg, overflow: 'hidden' },
  page: { alignItems: 'center', justifyContent: 'center' },
  overlay: {
    ...StyleSheet.absoluteFill,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    padding: space[3],
  },
  chips: { flexDirection: 'row', gap: space[2] },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 36,
    paddingHorizontal: space[3],
    borderRadius: 18,
    backgroundColor: 'rgba(20,17,15,0.62)',
  },
  chipLabel: { color: LIGHT },
  counter: {
    paddingHorizontal: space[2],
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: 'rgba(20,17,15,0.55)',
  },
  stripBlock: { gap: space[1] },
  strip: { gap: GAP, paddingVertical: space[1], alignItems: 'center' },
  thumb: { width: THUMB, height: THUMB },
  dropTarget: { opacity: 0.55 },
  thumbImage: { width: THUMB, height: THUMB, borderRadius: radius.md },
  badge: {
    position: 'absolute',
    top: 4,
    left: 4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: { lineHeight: 14 },
  add: {
    width: THUMB,
    height: THUMB,
    borderRadius: radius.md,
    borderWidth: 2,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hint: { paddingHorizontal: space[1] },
});
