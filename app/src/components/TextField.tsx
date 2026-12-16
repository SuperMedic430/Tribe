import { useState } from 'react';
import { Platform, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { fonts, fontSize, radius, space, touchTarget, useTheme } from '@/theme';

import { Text } from './Text';

type TextFieldProps = Omit<TextInputProps, 'style'> & {
  label: string;
  /** Aide affichée sous le champ quand il n'y a pas d'erreur. */
  hint?: string;
  error?: string | null;
  /** Texte fixe avant la saisie, par exemple « @ ». */
  prefix?: string;
};

export function TextField({ label, hint, error, prefix, multiline, ...rest }: TextFieldProps) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const message = error ?? hint;

  return (
    <View style={styles.root}>
      <Text variant="caption">{label}</Text>
      <View
        style={[
          styles.box,
          multiline ? styles.multiline : null,
          {
            backgroundColor: colors.surface,
            borderColor: error ? colors.accent : focused ? colors.text : colors.border,
          },
        ]}>
        {prefix ? <Text tone="muted">{prefix}</Text> : null}
        <TextInput
          {...rest}
          multiline={multiline}
          accessibilityLabel={label}
          accessibilityHint={message ?? undefined}
          placeholderTextColor={colors.textMuted}
          selectionColor={colors.accent}
          onFocus={(event) => {
            setFocused(true);
            rest.onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            rest.onBlur?.(event);
          }}
          style={[
            styles.input,
            multiline ? styles.inputMultiline : null,
            webNoOutline,
            { color: colors.text },
          ]}
        />
      </View>
      {message ? (
        <Text
          variant="caption"
          tone={error ? 'accent' : 'muted'}
          accessibilityLiveRegion={error ? 'polite' : 'none'}>
          {message}
        </Text>
      ) : null}
    </View>
  );
}

// Sur le web, le cadre du champ sert déjà d'indicateur de focus : pas de second contour.
const webNoOutline = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null;

const styles = StyleSheet.create({
  root: { gap: space[2] },
  box: {
    minHeight: touchTarget + space[2],
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[1],
    paddingHorizontal: space[4],
    borderRadius: radius.md,
    borderWidth: 1.5,
  },
  multiline: { alignItems: 'flex-start', paddingVertical: space[3] },
  input: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: fontSize.md,
    paddingVertical: space[2],
  },
  inputMultiline: { minHeight: 88, textAlignVertical: 'top', paddingVertical: 0 },
});
