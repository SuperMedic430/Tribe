import { Stack } from 'expo-router';

import { grotte } from '@/features/auth/grotte/couleurs';
import { useTheme } from '@/theme';

// Sans autre indication, la navigation ouvre le premier écran de cette liste :
// l'ordre est donc écrit ici, la bienvenue d'abord.
export const unstable_settings = { anchor: 'index' };

export default function AuthLayout() {
  const { colors } = useTheme();
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Screen name="index" />
      {/* On entre dans la grotte : l'accueil plonge dans le noir, puis la paroi apparaît en fondu. */}
      <Stack.Screen
        name="courriel"
        options={{ animation: 'fade', contentStyle: { backgroundColor: grotte.fond } }}
      />
      <Stack.Screen
        name="code"
        options={{ animation: 'fade', contentStyle: { backgroundColor: grotte.fond } }}
      />
    </Stack>
  );
}
