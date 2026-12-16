import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSession } from '@/auth/SessionProvider';
import { MoiIcon } from '@/brand/generated/icons';
import { BackHeader } from '@/components/BackHeader';
import { EmptyState } from '@/components/EmptyState';
import { LoadError } from '@/components/LoadError';
import { useProfileByUsername } from '@/features/invite/hooks';
import { usernameFromParam } from '@/features/invite/link';
import { fr } from '@/i18n/fr';
import { useTheme } from '@/theme';

/** Arrivée d'un lien d'invitation ou d'un code QR : on retrouve la personne et on ouvre son profil. */
export default function InviteLandingScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { session } = useSession();
  const params = useLocalSearchParams<{ username: string }>();
  const username = usernameFromParam(params.username);
  const profile = useProfileByUsername(username);

  if (profile.data) {
    if (profile.data.id === session?.user.id) return <Redirect href="/profil" />;
    return <Redirect href={{ pathname: '/personne/[id]', params: { id: profile.data.id } }} />;
  }

  const leave = () => (router.canGoBack() ? router.back() : router.replace('/'));
  return (
    <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>
      <BackHeader onBack={leave} />
      {username === null || profile.data === null ? (
        <EmptyState icon={MoiIcon} title={fr.invite.unknownTitle} body={fr.invite.unknownBody} />
      ) : profile.isError ? (
        <LoadError message={fr.invite.loadError} onRetry={() => void profile.refetch()} />
      ) : null}
    </View>
  );
}
