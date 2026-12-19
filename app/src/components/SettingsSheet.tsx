import { useMutation } from '@tanstack/react-query';
import { useRouter, type Href } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { EcrireIcon, InviterIcon, ReglagesIcon, RetourIcon } from '@/brand/generated/icons';
import { signOut } from '@/features/auth/api';
import { fr } from '@/i18n/fr';
import { errorMessage } from '@/lib/errors';
import { space, useTheme } from '@/theme';

import { BottomSheet, SheetRow } from './BottomSheet';
import { Button } from './Button';
import { ErrorText } from './ErrorText';
import { Text } from './Text';

type SettingsSheetProps = {
  visible: boolean;
  onClose: () => void;
};

/**
 * Les réglages du profil, dans un panneau qui monte du bas, comme sur Instagram : les gestes de tous
 * les jours sont à un toucher (modifier mon profil, inviter, me déconnecter). Le reste (personnes
 * bloquées, documents légaux, supprimer mon compte) garde sa page, derrière la dernière rangée.
 */
export function SettingsSheet({ visible, onClose }: SettingsSheetProps) {
  return (
    <BottomSheet visible={visible} onClose={onClose} closeLabel={fr.settings.closeMenu}>
      <Menu onClose={onClose} />
    </BottomSheet>
  );
}

/** Le contenu du panneau. Monté à chaque ouverture : on repart toujours du menu. */
function Menu({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const { colors } = useTheme();
  const [confirming, setConfirming] = useState(false);
  // Après la déconnexion, la session disparaît et l'app revient d'elle-même à l'écran de bienvenue.
  const leave = useMutation({ mutationFn: signOut });

  const go = (href: Href) => {
    onClose();
    router.push(href);
  };

  if (confirming) {
    return (
      <View style={styles.panel}>
        <Text variant="heading" accessibilityRole="header">
          {fr.settings.signOutTitle}
        </Text>
        <Text tone="muted">{fr.settings.signOutBody}</Text>
        <ErrorText message={leave.isError ? errorMessage(leave.error) : null} />
        <Button
          label={fr.settings.signOut}
          variant="accent"
          loading={leave.isPending}
          onPress={() => leave.mutate()}
        />
        <Button
          label={fr.common.cancel}
          variant="ghost"
          disabled={leave.isPending}
          onPress={() => setConfirming(false)}
        />
      </View>
    );
  }

  const rule = <View style={[styles.rule, { backgroundColor: colors.border }]} />;
  return (
    <View style={styles.menu} accessibilityLabel={fr.settings.menuLabel}>
      <SheetRow
        icon={EcrireIcon}
        label={fr.profile.edit}
        color={colors.text}
        onPress={() => go('/modifier-profil')}
      />
      {rule}
      <SheetRow
        icon={InviterIcon}
        label={fr.invite.open}
        color={colors.text}
        onPress={() => go('/inviter')}
      />
      {rule}
      <SheetRow
        icon={ReglagesIcon}
        label={fr.settings.more}
        color={colors.text}
        onPress={() => go('/reglages')}
      />
      {rule}
      <SheetRow
        icon={RetourIcon}
        label={fr.settings.signOut}
        color={colors.accent}
        onPress={() => setConfirming(true)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  menu: { paddingBottom: space[2] },
  rule: { height: StyleSheet.hairlineWidth, marginHorizontal: space[5] },
  panel: { gap: space[3], paddingHorizontal: space[4], paddingBottom: space[2] },
});
