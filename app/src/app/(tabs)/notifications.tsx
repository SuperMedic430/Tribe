import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, View } from 'react-native';

import { JaimeIcon } from '@/brand/generated/icons';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { ErrorText } from '@/components/ErrorText';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import type { AppNotification } from '@/features/notifications/api';
import { notificationTarget, notificationText } from '@/features/notifications/display';
import { useMarkAllRead, useNotifications } from '@/features/notifications/hooks';
import { formatPostDate } from '@/features/posts/display';
import { useAvatarUrl } from '@/features/profile/hooks';
import { fr } from '@/i18n/fr';
import { radius, space, touchTarget, useTheme } from '@/theme';

function NotificationRow({ notification, onPress }: { notification: AppNotification; onPress: () => void }) {
  const { colors } = useTheme();
  const avatar = useAvatarUrl(notification.actor.avatarPath);
  const text = notificationText(notification);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={notification.read ? text : `${fr.notifications.isNew}. ${text}`}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: notification.read ? 'transparent' : colors.surface,
          borderColor: notification.read ? 'transparent' : colors.border,
          opacity: pressed ? 0.7 : 1,
        },
      ]}>
      <Avatar
        uri={avatar.data}
        name={notification.actor.displayName || notification.actor.username}
        size={44}
      />
      <View style={styles.rowText}>
        <Text variant={notification.read ? 'body' : 'bodyStrong'}>{text}</Text>
        <Text variant="caption" tone="muted">
          {formatPostDate(notification.createdAt)}
        </Text>
      </View>
      {notification.read ? null : <View style={[styles.dot, { backgroundColor: colors.accent }]} />}
    </Pressable>
  );
}

export default function NotificationsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const notifications = useNotifications();
  const { mutate: markRead } = useMarkAllRead();
  const { refetch } = notifications;

  // Ouvrir l'onglet, c'est avoir vu : la pastille s'éteint, et la liste se met à jour.
  useFocusEffect(
    useCallback(() => {
      // D'abord lire la liste (avec ses « nouveau »), ensuite seulement marquer comme vu.
      void refetch().then(() => markRead());
    }, [refetch, markRead]),
  );

  const open = (notification: AppNotification) => {
    const target = notificationTarget(notification);
    if (target.screen === 'tribe') router.push('/ma-tribu');
    else if (target.screen === 'person')
      router.push({ pathname: '/personne/[id]', params: { id: target.id } });
    else router.push({ pathname: '/publication/[id]', params: { id: target.id } });
  };

  return (
    <Screen title={fr.notifications.title}>
      <FlatList
        data={notifications.data ?? []}
        keyExtractor={(notification) => notification.id}
        renderItem={({ item }) => <NotificationRow notification={item} onPress={() => open(item)} />}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={notifications.isRefetching}
            onRefresh={() => void refetch()}
            tintColor={colors.text}
          />
        }
        ListEmptyComponent={
          notifications.isPending ? undefined : notifications.isError ? (
            <View style={styles.note}>
              <ErrorText message={fr.notifications.loadError} />
              <Button label={fr.common.retry} variant="secondary" onPress={() => void refetch()} />
            </View>
          ) : (
            <View style={styles.empty}>
              <EmptyState
                icon={JaimeIcon}
                title={fr.notifications.emptyTitle}
                body={fr.notifications.emptyBody}
              />
            </View>
          )
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    flexGrow: 1,
    paddingHorizontal: space[4],
    paddingTop: space[2],
    paddingBottom: space[8],
    gap: space[2],
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    minHeight: touchTarget + space[4],
    padding: space[3],
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  rowText: { flex: 1, gap: 2 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  note: { gap: space[4], paddingTop: space[6] },
  empty: { flex: 1, minHeight: 420 },
});
