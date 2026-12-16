import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RetourIcon } from '@/brand/generated/icons';
import { fr } from '@/i18n/fr';
import { iconSize, space, touchTarget, useTheme } from '@/theme';

import { StatusCornerBand } from './StatusCornerBand';
import { Text } from './Text';

type FormScreenProps = {
  title: string;
  body?: string;
  /** Affiche la flèche de retour. */
  onBack?: () => void;
  children: ReactNode;
};

/** Cadre des écrans de saisie : titre peint, contenu qui défile, clavier qui ne cache rien. */
export function FormScreen({ title, body, onBack, children }: FormScreenProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + space[3], paddingBottom: insets.bottom + space[6] },
        ]}>
        <StatusCornerBand style={styles.head} justify="flex-start">
          <View style={styles.back}>
            {onBack ? (
              <Pressable
                onPress={onBack}
                accessibilityRole="button"
                accessibilityLabel={fr.common.back}
                hitSlop={8}
                style={styles.backButton}>
                <RetourIcon size={iconSize.lg} color={colors.text} />
              </Pressable>
            ) : null}
          </View>
          <Text variant="display" accessibilityRole="header">
            {title}
          </Text>
          {body ? <Text tone="muted">{body}</Text> : null}
        </StatusCornerBand>
        <View style={styles.fields}>{children}</View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: space[6], gap: space[3] },
  head: { gap: space[3] },
  back: { minHeight: touchTarget },
  backButton: { width: touchTarget, height: touchTarget, justifyContent: 'center' },
  fields: { gap: space[5], marginTop: space[4] },
});
