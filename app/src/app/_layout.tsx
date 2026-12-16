import {
  BricolageGrotesque_700Bold,
  BricolageGrotesque_800ExtraBold,
} from '@expo-google-fonts/bricolage-grotesque';
import { CaveatBrush_400Regular } from '@expo-google-fonts/caveat-brush';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import * as Linking from 'expo-linking';
import { Stack, useRouter, type ErrorBoundaryProps } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { SessionProvider, useSession } from '@/auth/SessionProvider';
import { ConfigError } from '@/components/ConfigError';
import { CrashScreen } from '@/components/CrashScreen';
import { LoadError } from '@/components/LoadError';
import { parseInviteLink, rememberInvite, takePendingInvite } from '@/features/invite/link';
import { useMyProfile } from '@/features/profile/hooks';
import { fr } from '@/i18n/fr';
import { EnvError, readEnv } from '@/lib/env';
import { ThemeProvider, useTheme } from '@/theme';

void SplashScreen.preventAutoHideAsync();

/** Si un écran plante, on montre un message clair au lieu d'une page blanche. */
export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  return <CrashScreen onRetry={() => void retry()} />;
}

function configProblem(): string | null {
  try {
    readEnv();
    return null;
  } catch (error) {
    if (error instanceof EnvError) return error.message;
    throw error;
  }
}

// Une seule mémoire des données pour toute l'app, vidée à la déconnexion.
const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 1 }, mutations: { retry: 0 } },
});

/** Décide quels écrans sont accessibles : connexion, création du profil, ou l'app. */
function Navigation() {
  const { colors } = useTheme();
  const { session, loading } = useSession();
  const profile = useMyProfile();
  const signedIn = session !== null;

  // À la déconnexion, on efface tout ce que l'app gardait en mémoire sur la personne.
  useEffect(() => {
    if (!loading && !signedIn) queryClient.clear();
  }, [loading, signedIn]);

  const waiting = loading || (signedIn && profile.isPending);
  useEffect(() => {
    if (!waiting) void SplashScreen.hideAsync();
  }, [waiting]);

  // Un lien d'invitation ouvert avant d'être connecté : on le garde, puis on l'ouvre une fois
  // la personne entrée dans l'app. (Déjà connectée, c'est le routeur qui ouvre le lien.)
  const onboarded = signedIn && profile.data?.onboarded_at != null;
  const url = Linking.useURL();
  const router = useRouter();
  useEffect(() => {
    const invited = parseInviteLink(url);
    if (invited && !waiting && !onboarded) rememberInvite(invited);
  }, [url, waiting, onboarded]);
  useEffect(() => {
    if (!onboarded) return;
    const invited = takePendingInvite();
    if (invited) router.push({ pathname: '/u/[username]', params: { username: invited } });
  }, [onboarded, router]);

  if (waiting) return null;

  if (signedIn && profile.isError) {
    return <LoadError message={fr.profile.loadError} onRetry={() => void profile.refetch()} />;
  }

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Protected guard={signedIn && !onboarded}>
        <Stack.Screen name="creer-profil" />
      </Stack.Protected>
      <Stack.Protected guard={onboarded}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="modifier-profil" />
        <Stack.Screen name="reglages" />
        <Stack.Screen name="publier" />
        <Stack.Screen name="ma-tribu" />
        <Stack.Screen name="personne/[id]" />
        <Stack.Screen name="publication/[id]" />
        <Stack.Screen name="inviter" />
        <Stack.Screen name="u/[username]" />
      </Stack.Protected>
      {/* Les textes légaux se lisent avec ou sans compte. */}
      <Stack.Screen name="legal/[document]" />
    </Stack>
  );
}

function Root() {
  const { scheme } = useTheme();
  const problem = configProblem();

  return (
    <>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      {problem ? (
        <ConfigError message={problem} />
      ) : (
        <QueryClientProvider client={queryClient}>
          <SessionProvider>
            <Navigation />
          </SessionProvider>
        </QueryClientProvider>
      )}
    </>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    CaveatBrush_400Regular,
    BricolageGrotesque_700Bold,
    BricolageGrotesque_800ExtraBold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });
  const ready = loaded || error !== null;

  // L'écran de démarrage reste affiché jusqu'à ce qu'on sache quoi montrer (voir Navigation).
  useEffect(() => {
    if (ready && configProblem()) void SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <Root />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
