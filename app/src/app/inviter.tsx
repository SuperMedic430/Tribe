import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Platform, ScrollView, Share, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackHeader } from '@/components/BackHeader';
import { Button } from '@/components/Button';
import { ErrorText } from '@/components/ErrorText';
import { QrCode } from '@/components/QrCode';
import { Text } from '@/components/Text';
import { inviteLink } from '@/features/invite/link';
import { useMyProfile } from '@/features/profile/hooks';
import { fr } from '@/i18n/fr';
import { radius, space, useTheme } from '@/theme';

export default function InviteScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const profile = useMyProfile();
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);

  const username = profile.data?.username;
  const link = username ? inviteLink(username) : null;

  const copy = async () => {
    if (!link) return;
    setFailed(false);
    try {
      await Clipboard.setStringAsync(link);
      setCopied(true);
    } catch {
      setFailed(true);
    }
  };

  const share = async () => {
    if (!link) return;
    setFailed(false);
    try {
      // Sur le web, le partage du système n'existe pas partout : on copie le lien à la place.
      if (Platform.OS === 'web') await copy();
      else await Share.share({ message: fr.invite.shareMessage(link) });
    } catch {
      setFailed(true);
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <BackHeader title={fr.invite.title} onBack={() => router.back()} />
      {link && username ? (
        <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + space[8] }]}>
          <Text tone="muted" align="center">
            {fr.invite.intro}
          </Text>
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <QrCode value={link} size={220} label={fr.invite.qrLabel(username)} />
            <Text variant="bodyStrong" align="center">
              @{username}
            </Text>
          </View>
          <Text variant="caption" tone="muted" align="center" selectable>
            {link}
          </Text>
          <View style={styles.actions}>
            <Button label={fr.invite.share} onPress={() => void share()} />
            <Button
              label={copied ? fr.invite.copied : fr.invite.copy}
              variant="secondary"
              onPress={() => void copy()}
            />
          </View>
          <ErrorText message={failed ? fr.invite.failed : null} />
          <Text variant="caption" tone="muted" align="center">
            {fr.invite.note}
          </Text>
        </ScrollView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: space[5], paddingTop: space[3], gap: space[5] },
  card: {
    alignSelf: 'center',
    alignItems: 'center',
    gap: space[3],
    padding: space[5],
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  actions: { gap: space[3] },
});
