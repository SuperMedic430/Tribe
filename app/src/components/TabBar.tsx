import type { BottomTabBarProps } from 'expo-router/js-tabs';
import * as Haptics from 'expo-haptics';
import type { ComponentType } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import {
  AccueilIcon,
  CreerIcon,
  DecouverteIcon,
  JaimeIcon,
  MoiIcon,
  type IconProps,
} from '@/brand/generated/icons';
import { useUnreadCount } from '@/features/notifications/hooks';
import { fr } from '@/i18n/fr';
import { fonts, iconSize, radius, space, touchTarget, useTheme } from '@/theme';

import { Text } from './Text';

// Les quatre onglets, dans l'ordre. Le + se place au milieu : ce n'est pas un écran,
// il ouvre le menu de création.
export const TAB_ITEMS = [
  { route: 'index', label: fr.tabs.home, icon: AccueilIcon },
  { route: 'decouverte', label: fr.tabs.discover, icon: DecouverteIcon },
  { route: 'notifications', label: fr.tabs.notifications, icon: JaimeIcon },
  { route: 'profil', label: fr.tabs.profile, icon: MoiIcon },
] as const satisfies readonly { route: string; label: string; icon: ComponentType<IconProps> }[];

const CREATE_INDEX = 2;
const CREATE_SIZE = 60;

type TabBarProps = BottomTabBarProps & { onCreate: () => void };

function tap() {
  if (Platform.OS === 'ios' || Platform.OS === 'android') {
    void Haptics.selectionAsync().catch(() => undefined);
  }
}

export function TabBar({ state, emitter, navigateToTab, insets, onCreate }: TabBarProps) {
  const { colors } = useTheme();
  const activeRoute = state.routes[state.index]?.name;
  const unread = useUnreadCount();

  const tabs = TAB_ITEMS.map((item) => {
    const route = state.routes.find((candidate) => candidate.name === item.route);
    const focused = activeRoute === item.route;
    const Icon = item.icon;
    const hasUnread = item.route === 'notifications' && unread > 0;

    const onPress = () => {
      if (!route) return;
      tap();
      const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
      if (!focused && !event.defaultPrevented) navigateToTab(route.key);
    };

    return (
      <Pressable
        key={item.route}
        onPress={onPress}
        accessibilityRole="tab"
        accessibilityState={{ selected: focused }}
        accessibilityLabel={hasUnread ? `${item.label}, ${fr.notifications.unreadBadge}` : item.label}
        style={styles.tab}
        hitSlop={4}>
        <View>
          <Icon size={iconSize.md} color={colors.text} />
          {/* Pas de chiffre : on signale seulement qu'il y a du nouveau. */}
          {hasUnread ? (
            <View
              testID="unread-dot"
              style={[styles.dot, { backgroundColor: colors.accent, borderColor: colors.surface }]}
            />
          ) : null}
        </View>
        <Text
          variant="label"
          numberOfLines={1}
          style={focused ? { fontFamily: fonts.bodySemibold } : undefined}
          maxFontSizeMultiplier={1.2}>
          {item.label}
        </Text>
        {/* Onglet actif : un petit coup de pinceau ocre rouge sous le mot. */}
        <View style={[styles.stroke, { backgroundColor: focused ? colors.accent : 'transparent' }]} />
      </Pressable>
    );
  });

  const create = (
    <View key="create" style={styles.createSlot}>
      <Pressable
        onPress={() => {
          tap();
          onCreate();
        }}
        accessibilityRole="button"
        accessibilityLabel={fr.create.title}
        style={({ pressed }) => [
          styles.create,
          { backgroundColor: colors.text, borderColor: colors.surface, opacity: pressed ? 0.85 : 1 },
        ]}>
        <CreerIcon size={iconSize.lg} color={colors.background} />
      </Pressable>
    </View>
  );

  return (
    <View
      accessibilityRole="tablist"
      style={[
        styles.bar,
        {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          paddingBottom: Math.max(insets.bottom, space[2]),
        },
      ]}>
      {[...tabs.slice(0, CREATE_INDEX), create, ...tabs.slice(CREATE_INDEX)]}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: space[2],
    paddingHorizontal: space[1],
  },
  tab: {
    flex: 1,
    minHeight: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  stroke: { width: 22, height: 3, borderRadius: radius.pill, marginTop: 2, transform: [{ rotate: '-3deg' }] },
  dot: {
    position: 'absolute',
    top: -2,
    right: -4,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
  },
  createSlot: { flex: 1, alignItems: 'center' },
  create: {
    width: CREATE_SIZE,
    height: CREATE_SIZE,
    borderRadius: CREATE_SIZE / 2,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    // Le + dépasse de la barre, comme sur la maquette.
    marginTop: -(CREATE_SIZE / 2),
  },
});
