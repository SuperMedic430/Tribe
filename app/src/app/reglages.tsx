import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useSession } from '@/auth/SessionProvider';
import { Button } from '@/components/Button';
import { ErrorText } from '@/components/ErrorText';
import { FormScreen } from '@/components/FormScreen';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import { signOut } from '@/features/auth/api';
import { useDeleteAccount } from '@/features/profile/hooks';
import { fr } from '@/i18n/fr';
import { errorMessage } from '@/lib/errors';
import { radius, space, useTheme } from '@/theme';

export default function SettingsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { session } = useSession();
  const [confirming, setConfirming] = useState(false);
  const [typed, setTyped] = useState('');

  // Après la déconnexion ou la suppression, la session disparaît et l'app revient à l'écran de bienvenue.
  const leave = useMutation({ mutationFn: signOut });
  const remove = useDeleteAccount();
  const confirmed = typed.trim().toUpperCase() === fr.settings.deleteWord;

  return (
    <FormScreen title={fr.settings.title} onBack={() => router.back()}>
      <Text variant="heading">{fr.settings.account}</Text>
      {session?.user.email ? <Text tone="muted">{session.user.email}</Text> : null}
      <Button
        label={fr.settings.signOut}
        variant="secondary"
        loading={leave.isPending}
        onPress={() => leave.mutate()}
      />
      <ErrorText message={leave.isError ? errorMessage(leave.error) : null} />

      {confirming ? (
        <View style={[styles.danger, { borderColor: colors.accent, backgroundColor: colors.surface }]}>
          <Text variant="heading">{fr.settings.deleteTitle}</Text>
          <Text>{fr.settings.deleteBody}</Text>
          <TextField
            label={fr.settings.deleteTypeLabel(fr.settings.deleteWord)}
            value={typed}
            onChangeText={setTyped}
            autoCapitalize="characters"
            autoCorrect={false}
          />
          <ErrorText message={remove.isError ? errorMessage(remove.error) : null} />
          <Button
            label={fr.settings.deleteConfirm}
            variant="accent"
            disabled={!confirmed || !session}
            loading={remove.isPending}
            onPress={() => session && remove.mutate(session.user.id)}
          />
          <Button
            label={fr.common.cancel}
            variant="ghost"
            onPress={() => {
              setConfirming(false);
              setTyped('');
            }}
          />
        </View>
      ) : (
        <Button label={fr.settings.deleteAccount} variant="danger" onPress={() => setConfirming(true)} />
      )}
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  danger: { gap: space[4], padding: space[5], borderRadius: radius.lg, borderWidth: 1.5 },
});
