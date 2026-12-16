import type { ComponentType } from 'react';
import { StyleSheet, View } from 'react-native';

import type { IconProps } from '@/brand/generated/icons';
import { space, useTheme } from '@/theme';

import { Text } from './Text';

type EmptyStateProps = {
  icon: ComponentType<IconProps>;
  title: string;
  body: string;
};

/** Ce qu'on montre quand un écran n'a encore rien à afficher. */
export function EmptyState({ icon: Icon, title, body }: EmptyStateProps) {
  const { colors } = useTheme();
  return (
    <View style={styles.root}>
      <Icon size={56} color={colors.text} />
      <Text variant="display" align="center" style={styles.title}>
        {title}
      </Text>
      <Text tone="muted" align="center">
        {body}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space[8],
    gap: space[3],
  },
  title: { marginTop: space[2] },
});
