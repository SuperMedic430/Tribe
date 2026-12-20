import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import type { Liker } from '@/features/posts/api';
import { fr } from '@/i18n/fr';
import { space } from '@/theme';

import { BottomSheet } from './BottomSheet';
import { PersonRow } from './PersonRow';
import { Text } from './Text';

type LikersSheetProps = {
  likers: Liker[];
  visible: boolean;
  onClose: () => void;
};

/**
 * Qui a aimé ma publication, comme sur Instagram, mais sans aucun chiffre : seulement des
 * personnes. Toucher une personne ouvre son profil.
 */
export function LikersSheet({ likers, visible, onClose }: LikersSheetProps) {
  const router = useRouter();
  const { height } = useWindowDimensions();
  return (
    <BottomSheet visible={visible} onClose={onClose} closeLabel={fr.post.closeLikers}>
      <View style={styles.panel}>
        <Text variant="heading" accessibilityRole="header">
          {fr.post.likersTitle}
        </Text>
        <ScrollView style={{ maxHeight: height * 0.55 }}>
          {likers.map((liker) => (
            <PersonRow
              key={liker.id}
              person={{
                username: liker.username,
                display_name: liker.displayName,
                avatar_path: liker.avatarPath,
              }}
              onPress={() => {
                onClose();
                router.push({ pathname: '/personne/[id]', params: { id: liker.id } });
              }}
            />
          ))}
        </ScrollView>
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  panel: { gap: space[2], paddingHorizontal: space[5], paddingBottom: space[2] },
});
