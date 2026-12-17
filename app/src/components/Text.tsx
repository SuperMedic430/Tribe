import { Text as NativeText, type TextProps as NativeTextProps, type TextStyle } from 'react-native';

import { fonts, fontSize, lineHeight, useTheme } from '@/theme';

// Les styles de texte de l'app. Un écran choisit une variante ; il ne fixe ni police ni taille.
const variants = {
  /** Moments forts : titres d'écran, écrans vides. Au pinceau, avec parcimonie. */
  display: {
    fontFamily: fonts.display,
    fontSize: fontSize['3xl'],
    lineHeight: fontSize['3xl'] * lineHeight.tight,
  },
  title: { fontFamily: fonts.headingHeavy, fontSize: fontSize.xl, lineHeight: fontSize.xl * 1.2 },
  heading: { fontFamily: fonts.heading, fontSize: fontSize.lg, lineHeight: fontSize.lg * 1.25 },
  /** Une publication de texte seul : plus gros que le texte courant. */
  lead: { fontFamily: fonts.bodyMedium, fontSize: fontSize.xl, lineHeight: fontSize.xl * 1.32 },
  body: { fontFamily: fonts.body, fontSize: fontSize.md, lineHeight: fontSize.md * lineHeight.normal },
  bodyStrong: {
    fontFamily: fonts.bodySemibold,
    fontSize: fontSize.md,
    lineHeight: fontSize.md * lineHeight.normal,
  },
  caption: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSize.sm,
    lineHeight: fontSize.sm * lineHeight.normal,
  },
  label: { fontFamily: fonts.bodyMedium, fontSize: fontSize.xs, lineHeight: fontSize.xs * 1.3 },
} as const satisfies Record<string, TextStyle>;

export type TextVariant = keyof typeof variants;

export type TextProps = NativeTextProps & {
  variant?: TextVariant;
  /** « muted » pour un texte secondaire, « accent » pour l'ocre rouge. */
  tone?: 'default' | 'muted' | 'accent' | 'onAccent';
  align?: TextStyle['textAlign'];
};

export function Text({ variant = 'body', tone = 'default', align, style, ...rest }: TextProps) {
  const { colors } = useTheme();
  const color =
    tone === 'muted'
      ? colors.textMuted
      : tone === 'accent'
        ? colors.accent
        : tone === 'onAccent'
          ? colors.onAccent
          : colors.text;
  return <NativeText {...rest} style={[variants[variant], { color, textAlign: align }, style]} />;
}
