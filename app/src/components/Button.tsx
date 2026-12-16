import { ActivityIndicator, Pressable, StyleSheet, type PressableProps, type ViewStyle } from 'react-native';

import { radius, space, touchTarget, useTheme } from '@/theme';

import { Text } from './Text';

type ButtonProps = Omit<PressableProps, 'style' | 'children'> & {
  label: string;
  /** primary : action principale (charbon). accent : ocre rouge. secondary : contour. ghost : texte seul. danger : action irréversible. */
  variant?: 'primary' | 'accent' | 'secondary' | 'ghost' | 'danger';
  loading?: boolean;
  style?: ViewStyle;
};

export function Button({
  label,
  variant = 'primary',
  loading = false,
  disabled,
  style,
  ...rest
}: ButtonProps) {
  const { colors } = useTheme();
  const inactive = disabled === true || loading;

  const palette = {
    primary: { background: colors.text, text: colors.background, border: colors.text },
    accent: { background: colors.accent, text: colors.onAccent, border: colors.accent },
    secondary: { background: 'transparent', text: colors.text, border: colors.text },
    ghost: { background: 'transparent', text: colors.text, border: 'transparent' },
    danger: { background: 'transparent', text: colors.accent, border: colors.accent },
  }[variant];

  return (
    <Pressable
      {...rest}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: inactive, busy: loading }}
      style={({ pressed }) => [
        styles.root,
        {
          backgroundColor: palette.background,
          borderColor: palette.border,
          opacity: inactive ? 0.5 : pressed ? 0.85 : 1,
        },
        style,
      ]}>
      {loading ? <ActivityIndicator color={palette.text} /> : null}
      <Text variant="bodyStrong" style={{ color: palette.text }}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    minHeight: touchTarget + space[2],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[2],
    paddingHorizontal: space[6],
    borderRadius: radius.pill,
    borderWidth: 1.5,
  },
});
