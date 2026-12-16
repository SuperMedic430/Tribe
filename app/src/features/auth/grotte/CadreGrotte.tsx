import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RetourIcon } from '@/brand/generated/icons';
import { fr } from '@/i18n/fr';
import { fonts, iconSize, touchTarget } from '@/theme';

import { grotte } from './couleurs';

type CadreGrotteProps = {
  titre: string;
  onBack?: () => void;
  /** Espace laissé en haut, au-dessus du titre (par exemple pour le feu). */
  haut?: number;
  children: ReactNode;
};

/**
 * Le contenu centré des écrans dans la grotte : titre peint, texte court, champs.
 * Le coin en haut à droite reste libre (l'heure et le réseau de l'iPhone s'y affichent).
 */
export function CadreGrotte({ titre, onBack, haut, children }: CadreGrotteProps) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const debut = haut ?? Math.max(insets.top + 120, height * 0.27);
  return (
    <KeyboardAvoidingView
      style={StyleSheet.absoluteFill}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {onBack ? (
        <Pressable
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel={fr.common.back}
          hitSlop={8}
          style={[styles.retour, { top: insets.top + 8 }]}>
          <RetourIcon size={iconSize.md} color={grotte.kaolin} />
        </Pressable>
      ) : null}
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.contenu, { paddingTop: debut, paddingBottom: insets.bottom + 24 }]}>
        <Text accessibilityRole="header" style={styles.titre}>
          {titre}
        </Text>
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export function TexteGrotte({ children, petit }: { children: ReactNode; petit?: boolean }) {
  return <Text style={[styles.texte, petit && styles.petit]}>{children}</Text>;
}

export function ErreurGrotte({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.erreur}>
      {message}
    </Text>
  );
}

export function ChampGrotte(props: TextInputProps) {
  return (
    <TextInput
      placeholderTextColor="rgba(244,238,227,0.45)"
      selectionColor={grotte.accent}
      {...props}
      style={[styles.champ, props.style]}
    />
  );
}

const styles = StyleSheet.create({
  retour: {
    position: 'absolute',
    left: 14,
    zIndex: 2,
    width: touchTarget,
    height: touchTarget,
    borderRadius: 999,
    backgroundColor: 'rgba(244,238,227,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  contenu: { flexGrow: 1, alignItems: 'center', paddingHorizontal: 24, gap: 14 },
  titre: {
    fontFamily: fonts.display,
    fontSize: 40,
    lineHeight: 44,
    color: grotte.kaolin,
    textAlign: 'center',
  },
  texte: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 22,
    color: grotte.textMuted,
    textAlign: 'center',
  },
  petit: { fontSize: 13, lineHeight: 18 },
  erreur: {
    fontFamily: fonts.bodyMedium,
    fontSize: 14,
    lineHeight: 20,
    color: grotte.ocreJauneVif,
    textAlign: 'center',
  },
  champ: {
    alignSelf: 'stretch',
    height: 56,
    marginTop: 8,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(244,238,227,0.28)',
    backgroundColor: 'rgba(244,238,227,0.07)',
    color: grotte.kaolin,
    fontFamily: fonts.body,
    fontSize: 17,
    textAlign: 'center',
    paddingHorizontal: 16,
  },
});
