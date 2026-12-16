import { useRouter } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { useState } from 'react';

import { CreateMenu } from '@/components/CreateMenu';
import { TabBar } from '@/components/TabBar';
import { useTheme } from '@/theme';

export default function TabsLayout() {
  const { colors } = useTheme();
  const router = useRouter();
  const [creating, setCreating] = useState(false);

  return (
    <>
      <Tabs
        screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.background } }}
        tabBar={(props) => <TabBar {...props} onCreate={() => setCreating(true)} />}>
        <Tabs.Screen name="index" />
        <Tabs.Screen name="decouverte" />
        <Tabs.Screen name="notifications" />
        <Tabs.Screen name="profil" />
      </Tabs>
      <CreateMenu
        visible={creating}
        onClose={() => setCreating(false)}
        onSelect={(kind) => router.push({ pathname: '/publier', params: { type: kind } })}
      />
    </>
  );
}
