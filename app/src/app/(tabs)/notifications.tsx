import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import {
  CommenterIcon,
  InviterIcon,
  JaimePleinIcon,
  TribuIcon,
  type IconProps,
} from '@/brand/generated/icons';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { ArcheVide } from '@/components/ArcheVide';
import { ErrorText } from '@/components/ErrorText';
import { NotificationScenes } from '@/components/NotificationScenes';
import { Text } from '@/components/Text';
import type { AppNotification, NotificationKind } from '@/features/notifications/api';
import { notificationTarget, notificationText, thoughtOfMeToday } from '@/features/notifications/display';
import { useMarkAllRead, useNotifications } from '@/features/notifications/hooks';
import { formatPostDate } from '@/features/posts/display';
import { useAvatarUrl } from '@/features/profile/hooks';
import { useIncomingRequests, usePersonAction } from '@/features/tribe/hooks';
import { fr } from '@/i18n/fr';
import { useStatusCorner } from '@/lib/status-corner';
import { fonts, radius, space, touchTarget, useTheme } from '@/theme';

type Filter = 'all' | 'tribe' | 'like' | 'comment';
const FILTERS: Filter[] = ['all', 'tribe', 'like', 'comment'];
const FILTER_KINDS: Record<Exclude<Filter, 'all'>, NotificationKind[]> = {
  tribe: ['link_request', 'link_accepted'],
  like: ['like'],
  comment: ['comment'],
};

const MARK = 36;
const BANNER_FACES = 4;

const ICONS: Record<NotificationKind, (props: IconProps) => React.JSX.Element> = {
  link_request: InviterIcon,
  link_accepted: TribuIcon,
  like: JaimePleinIcon,
  comment: CommenterIcon,
};

function Face({ actor, size, ring }: { actor: AppNotification['actor']; size: number; ring: string }) {
  const avatar = useAvatarUrl(actor.avatarPath);
  return (
    <View style={{ borderRadius: size, borderWidth: 2, borderColor: ring }}>
      <Avatar uri={avatar.data} name={actor.displayName || actor.username} size={size} />
    </View>
  );
}

/** La petite flamme peinte du bandeau. */
function Flame() {
  return (
    <Svg width={20} height={24} viewBox="0 0 40 44" accessible={false}>
      <Path d="M20 4 C30 16 34 24 30 34 C27 41 13 41 10 34 C6 24 12 16 20 4 Z" fill="#E8875A" />
      <Path d="M20 18 C25 25 26 30 24 35 C22 39 18 39 16 35 C14 30 16 25 20 18 Z" fill="#F6C47A" />
    </Svg>
  );
}

function Banner({ people }: { people: AppNotification['actor'][] }) {
  const { colors } = useTheme();
  const faces = people.slice(0, BANNER_FACES);
  return (
    <View
      accessible
      accessibilityLabel={fr.notifications.thought(people.length).replace('\n', ' ')}
      style={[styles.banner, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={[styles.faces, { width: 30 + (faces.length - 1) * 20 }]}>
        {faces.map((actor, index) => (
          <View
            key={actor.id}
            style={{ position: 'absolute', left: index * 20, zIndex: BANNER_FACES - index }}>
            <Face actor={actor} size={30} ring={colors.surface} />
          </View>
        ))}
      </View>
      <Text variant="display" style={styles.bannerText}>
        {fr.notifications.thought(people.length)}
      </Text>
      <Flame />
    </View>
  );
}

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      hitSlop={4}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: active ? colors.text : 'transparent',
          borderColor: active ? colors.text : colors.border,
          opacity: pressed ? 0.75 : 1,
        },
      ]}>
      <Text variant="caption" style={{ color: active ? colors.background : colors.text }}>
        {label}
      </Text>
    </Pressable>
  );
}

type RowProps = {
  notification: AppNotification;
  first: boolean;
  last: boolean;
  requestId: string | null;
  onOpen: () => void;
  onProfile: () => void;
};

function TimelineRow({ notification, first, last, requestId, onOpen, onProfile }: RowProps) {
  const { colors } = useTheme();
  const act = usePersonAction();
  const Icon = ICONS[notification.kind];
  const fresh = !notification.read;
  const tint = notification.kind === 'comment' ? colors.highlight : colors.accent;
  const text = notificationText(notification);
  const name = notification.actor.displayName || notification.actor.username;
  const rest = text.startsWith(name) ? text.slice(name.length) : ` · ${text}`;

  return (
    <View style={styles.row}>
      {/* La ligne de la paroi : elle relie les marques, du premier événement au dernier. */}
      <View
        style={[
          styles.rail,
          { backgroundColor: colors.border, top: first ? MARK / 2 : 0, bottom: last ? undefined : 0 },
          last ? { height: MARK / 2 } : null,
        ]}
      />
      <View
        style={[
          styles.mark,
          { backgroundColor: colors.background, borderColor: fresh ? tint : colors.border },
        ]}>
        <Icon size={18} color={fresh ? tint : colors.textMuted} />
      </View>
      <View style={styles.rowBody}>
        <Pressable
          onPress={onOpen}
          accessibilityRole="button"
          accessibilityLabel={fresh ? `${fr.notifications.isNew}. ${text}` : text}
          style={({ pressed }) => [styles.rowText, { opacity: pressed ? 0.7 : 1 }]}>
          <Text style={{ color: fresh ? colors.text : colors.textMuted }}>
            <Text variant="bodyStrong" style={{ color: fresh ? colors.text : colors.textMuted }}>
              {name}
            </Text>
            {rest}
          </Text>
          <Text variant="caption" tone="muted">
            {formatPostDate(notification.createdAt)}
          </Text>
        </Pressable>
        {notification.kind === 'link_request' && requestId ? (
          <View style={styles.actions}>
            <Button
              label={fr.notifications.accept}
              variant="accent"
              loading={act.isPending}
              onPress={() => act.mutate({ action: 'accept', personId: notification.actor.id, requestId })}
              style={styles.action}
            />
            <Button
              label={fr.notifications.seeProfile}
              variant="secondary"
              onPress={onProfile}
              style={styles.action}
            />
          </View>
        ) : notification.kind === 'comment' && notification.postId ? (
          <View style={styles.actions}>
            <Button
              label={fr.notifications.reply}
              variant="secondary"
              onPress={onOpen}
              style={styles.action}
            />
          </View>
        ) : null}
      </View>
    </View>
  );
}

const SCENE_HEIGHT = 48;
const BANDEAU = 150;

export default function NotificationsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const notifications = useNotifications();
  const requests = useIncomingRequests();
  const { mutate: markRead } = useMarkAllRead();
  const { refetch } = notifications;
  const [filter, setFilter] = useState<Filter>('all');
  const corner = useStatusCorner();
  const [sceneWidth, setSceneWidth] = useState(0);
  // La roue de rafraîchissement ne tourne que si la personne a tiré la liste. Pendant la mise à
  // jour faite à l'ouverture de l'onglet, iOS la montrait aussi : la liste partait trop bas, puis
  // remontait d'un coup.
  const [pulled, setPulled] = useState(false);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [bandeauWidth, setBandeauWidth] = useState(0);
  const insets = useSafeAreaInsets();

  // Ouvrir l'onglet, c'est avoir vu : la pastille s'éteint, et la liste se met à jour.
  useFocusEffect(
    useCallback(() => {
      // D'abord lire la liste (avec ses « nouveau »), ensuite seulement marquer comme vu.
      void refetch().then(() => markRead());
    }, [refetch, markRead]),
  );

  const all = useMemo(() => notifications.data ?? [], [notifications.data]);
  const empty = !notifications.isPending && !notifications.isError && all.length === 0;
  const people = useMemo(() => thoughtOfMeToday(all, new Date()), [all]);
  const shown = filter === 'all' ? all : all.filter((item) => FILTER_KINDS[filter].includes(item.kind));
  const pendingByActor = new Map((requests.data ?? []).map((request) => [request.from.id, request.id]));

  const openPerson = (id: string) => router.push({ pathname: '/personne/[id]', params: { id } });
  const open = (notification: AppNotification) => {
    const target = notificationTarget(notification);
    if (target.screen === 'tribe') router.push('/ma-tribu');
    else if (target.screen === 'person') openPerson(target.id);
    else
      router.push({
        pathname: '/publication/[id]',
        // Une notification de commentaire ouvre directement le panneau des commentaires.
        params: notification.kind === 'comment' ? { id: target.id, commentaires: '1' } : { id: target.id },
      });
  };

  const header = (
    // iPhone Duo : tout l'en-tête (titre, bannière, filtres) se range à gauche de la pastille de
    // l'heure, dès le haut de l'écran, et la liste commence sous la pastille.
    <View
      style={[
        styles.header,
        // Téléphone ordinaire : sous l'heure et la caméra. Duo : à gauche de la pastille.
        corner.height > 0
          ? { paddingRight: corner.width, minHeight: corner.height + space[2] }
          : { paddingTop: insets.top },
      ]}>
      <View style={[styles.titleRow, corner.height > 0 ? styles.titleDuo : null]}>
        <Text variant="title" accessibilityRole="header" style={styles.title}>
          {fr.notifications.title}
        </Text>
        <View
          style={styles.scenes}
          onLayout={(event) => setSceneWidth(Math.round(event.nativeEvent.layout.width))}>
          {/* Page vide : le décor de la grotte suffit, pas de petites scènes par-dessus. */}
          {empty ? null : <NotificationScenes width={sceneWidth} height={SCENE_HEIGHT} />}
        </View>
      </View>
      {people.length > 0 ? <Banner people={people} /> : null}
      {all.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          accessibilityRole="toolbar"
          accessibilityLabel={fr.notifications.filterLabel}
          contentContainerStyle={styles.chips}>
          {FILTERS.map((key) => (
            <Chip
              key={key}
              label={fr.notifications.filters[key]}
              active={filter === key}
              onPress={() => setFilter(key)}
            />
          ))}
        </ScrollView>
      ) : null}
      {/* Tout est déjà vu : la tribu se repose autour du feu, au-dessus des anciennes notifications. */}
      {/* Tout est déjà vu : le décor de la grotte, en bandeau, au-dessus des anciennes notifications. */}
      {all.length > 0 && filter === 'all' && !all.some((item) => !item.read) ? (
        <View style={[styles.bandeau, { borderColor: colors.border, backgroundColor: colors.surface }]}>
          <View
            style={styles.bandeauDecor}
            onLayout={(event) => setBandeauWidth(Math.round(event.nativeEvent.layout.width))}>
            <ArcheVide width={bandeauWidth} height={BANDEAU} variant="bandeau" />
          </View>
          <View style={styles.bandeauTexte}>
            <Text variant="bodyStrong">{fr.notifications.calmTitle}</Text>
            <Text tone="muted">{fr.notifications.calmBody}</Text>
          </View>
        </View>
      ) : null}
    </View>
  );

  return (
    <View
      style={[styles.root, { backgroundColor: colors.background }]}
      onLayout={(event) => {
        const { width, height } = event.nativeEvent.layout;
        setSize({ width: Math.round(width), height: Math.round(height) });
      }}>
      {/* Aucune notification : la page entière devient le décor peint de la connexion. */}
      {empty ? <ArcheVide width={size.width} height={size.height} duo={corner.height > 0} /> : null}
      <FlatList
        data={shown}
        keyExtractor={(notification) => notification.id}
        renderItem={({ item, index }) => (
          <TimelineRow
            notification={item}
            first={index === 0}
            last={index === shown.length - 1}
            requestId={pendingByActor.get(item.actor.id) ?? null}
            onOpen={() => open(item)}
            onProfile={() => openPerson(item.actor.id)}
          />
        )}
        ListHeaderComponent={header}
        contentContainerStyle={styles.list}
        contentInsetAdjustmentBehavior="never"
        refreshControl={
          <RefreshControl
            refreshing={pulled}
            onRefresh={() => {
              setPulled(true);
              void Promise.allSettled([refetch(), requests.refetch()]).then(() => setPulled(false));
            }}
            tintColor={colors.text}
          />
        }
        ListEmptyComponent={
          notifications.isPending ? undefined : notifications.isError ? (
            <View style={styles.note}>
              <ErrorText message={fr.notifications.loadError} />
              <Button label={fr.common.retry} variant="secondary" onPress={() => void refetch()} />
            </View>
          ) : all.length > 0 ? (
            <Text tone="muted" style={styles.note}>
              {fr.notifications.filterEmpty}
            </Text>
          ) : (
            <View style={styles.empty}>
              <Text style={[styles.emptyTitle, { color: colors.text }]}>{fr.notifications.calmTitle}</Text>
              <Text tone="muted" style={styles.emptyBody}>
                {fr.notifications.calmBody}
              </Text>
            </View>
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  list: { flexGrow: 1, paddingHorizontal: space[5], paddingBottom: space[8] },
  header: { gap: space[3], paddingBottom: space[5] },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: space[3], paddingTop: space[3] },
  titleDuo: { paddingTop: space[6] },
  title: { fontFamily: fonts.headingHeavy, fontSize: 30, lineHeight: 34 },
  scenes: { flex: 1, height: SCENE_HEIGHT },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    minHeight: 64,
    paddingHorizontal: space[4],
    paddingVertical: space[2],
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  faces: { height: 34 },
  bannerText: { flex: 1, fontSize: 19, lineHeight: 21 },
  chips: { flexDirection: 'row', gap: space[2] },
  chip: {
    minHeight: 36,
    paddingHorizontal: space[3],
    borderRadius: radius.pill,
    borderWidth: 1.5,
    justifyContent: 'center',
  },
  row: { flexDirection: 'row', gap: space[4], paddingBottom: space[5] },
  rail: { position: 'absolute', left: MARK / 2 - 1, width: 2, borderRadius: 1 },
  mark: {
    width: MARK,
    height: MARK,
    borderRadius: MARK / 2,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBody: { flex: 1, gap: space[2], paddingTop: 6 },
  rowText: { gap: 2, minHeight: touchTarget - 14 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  action: { minHeight: 40, paddingHorizontal: space[4] },
  note: { gap: space[4], paddingTop: space[6] },
  empty: { alignItems: 'center', gap: space[2], paddingHorizontal: space[2] },
  emptyTitle: { fontFamily: fonts.headingHeavy, fontSize: 26, lineHeight: 30, textAlign: 'center' },
  emptyBody: { textAlign: 'center', maxWidth: 320 },
  bandeau: { borderWidth: 1, borderRadius: radius.lg, overflow: 'hidden' },
  bandeauDecor: { height: BANDEAU },
  bandeauTexte: { gap: space[1], paddingHorizontal: space[4], paddingVertical: space[3] },
});
