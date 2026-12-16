import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import type { Profile } from '@/features/profile/api';
import { useAvatarUrl } from '@/features/profile/hooks';
import { space, touchTarget } from '@/theme';

import { Avatar } from './Avatar';
import { Text } from './Text';

type PersonRowProps = {
  person: Pick<Profile, 'username' | 'display_name' | 'avatar_path'>;
  onPress: () => void;
  /** Boutons affichés sous le nom, par exemple « Accepter » et « Refuser ». */
  children?: ReactNode;
};

/** Une personne dans une liste : photo, nom et nom d'utilisateur. Toucher la ligne ouvre son profil. */
export function PersonRow({ person, onPress, children }: PersonRowProps) {
  const avatar = useAvatarUrl(person.avatar_path);
  const name = person.display_name || person.username;
  return (
    <View style={styles.root}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${name}, @${person.username}`}
        style={({ pressed }) => [styles.identity, { opacity: pressed ? 0.7 : 1 }]}>
        <Avatar uri={avatar.data} name={name} size={48} />
        <View style={styles.names}>
          <Text variant="bodyStrong" numberOfLines={1}>
            {name}
          </Text>
          <Text tone="muted" numberOfLines={1}>
            @{person.username}
          </Text>
        </View>
      </Pressable>
      {children ? <View style={styles.actions}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: space[3], paddingVertical: space[2] },
  identity: { flexDirection: 'row', alignItems: 'center', gap: space[3], minHeight: touchTarget },
  names: { flex: 1, gap: 2 },
  actions: { flexDirection: 'row', gap: space[3] },
});
