import { Stack } from 'expo-router';

import { useTheme } from '@/theme';

// Sans autre indication, la navigation ouvre le premier écran de cette liste :
// l'ordre est donc écrit ici, la bienvenue d'abord.
export const unstable_settings = { anchor: 'index' };

export default function AuthLayout() {
  const { colors } = useTheme();
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="courriel" />
      <Stack.Screen name="code" />
    </Stack>
  );
}
