import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fr } from '@/i18n/fr';
import { fontSize, fonts, radius, space, themes, touchTarget } from '@/theme';

const colors = themes.light.colors;

/**
 * Écran de secours quand l'app plante. Il ne dépend de rien d'autre (ni thème, ni données),
 * pour s'afficher même si ce sont eux qui ont cédé. Aucun détail technique n'est montré.
 */
export function CrashScreen({ onRetry }: { onRetry: () => void }) {
  return (
    <View style={styles.root} accessibilityRole="alert">
      <Text style={styles.title}>{fr.crash.title}</Text>
      <Text style={styles.body}>{fr.crash.body}</Text>
      <Pressable onPress={onRetry} accessibilityRole="button" style={styles.button}>
        <Text style={styles.buttonLabel}>{fr.crash.retry}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[4],
    padding: space[8],
    backgroundColor: colors.background,
  },
  title: { fontFamily: fonts.heading, fontSize: fontSize.xl, color: colors.text, textAlign: 'center' },
  body: { fontFamily: fonts.body, fontSize: fontSize.md, color: colors.text, textAlign: 'center' },
  button: {
    minHeight: touchTarget,
    paddingHorizontal: space[6],
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.text,
  },
  buttonLabel: { fontFamily: fonts.bodySemibold, fontSize: fontSize.md, color: colors.background },
});
