import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import type { ComponentType, ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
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

/** Le menu du + : trois mots, « Photo », « Vidéo », « Texte ». */
export function CreateMenu({ visible, onClose, onSelect }: CreateMenuProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <Pressable
        style={[styles.backdrop, { backgroundColor: 'rgba(20, 17, 15, 0.45)' }]}
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel={fr.create.close}
      />
      <View
        style={[styles.sheet, { paddingBottom: insets.bottom + MENU_OFFSET }]}
        pointerEvents="box-none"
        accessibilityViewIsModal>
        {OPTIONS.map(({ kind, label, icon: Icon }) => {
          const enabled = onSelect !== undefined;
          return (
            <Pressable
              key={kind}
              disabled={!enabled}
              onPress={() => {
                onClose();
                onSelect?.(kind);
              }}
              accessibilityRole="button"
              accessibilityLabel={label}
              accessibilityState={{ disabled: !enabled }}
              accessibilityHint={enabled ? undefined : fr.create.soon}
              style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}>
              <Glass>
                <Icon size={iconSize.lg} color={colors.text} />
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
          );
        })}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFill },
  sheet: { flex: 1, justifyContent: 'flex-end', paddingHorizontal: space[6], gap: space[3] },
  option: {
    minHeight: touchTarget + space[5],
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[4],
    paddingHorizontal: space[5],
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  optionLabel: { flex: 1 },
});
