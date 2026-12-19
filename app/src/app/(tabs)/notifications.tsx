import { Image } from 'expo-image';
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
  VideoIcon,
  type IconProps,
} from '@/brand/generated/icons';
import { tokens } from '@/brand/generated/tokens';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { ArcheVide } from '@/components/ArcheVide';
import { ErrorText } from '@/components/ErrorText';
import { NotificationScenes } from '@/components/NotificationScenes';
import { Text } from '@/components/Text';
import type { AppNotification, NotificationKind, NotificationPost } from '@/features/notifications/api';
import { notificationTarget, thoughtOfMeToday } from '@/features/notifications/display';
import {
  actorNames,
  groupAction,
  groupNotifications,
  groupSentence,
  latestComment,
  shortAgo,
  type NotificationGroup,
  type Section,
} from '@/features/notifications/groups';
import { useMarkAllRead, useNotifications } from '@/features/notifications/hooks';
import { useMediaUrls } from '@/features/posts/hooks';
import { useAvatarUrl } from '@/features/profile/hooks';
import type { IncomingRequest } from '@/features/tribe/api';
import { useIncomingRequests, usePersonAction } from '@/features/tribe/hooks';
import { fr } from '@/i18n/fr';
import { useStatusCorner } from '@/lib/status-corner';
import { fonts, radius, space, useTheme } from '@/theme';

type Filter = 'all' | 'tribe' | 'like' | 'comment';
const FILTERS: Filter[] = ['all', 'tribe', 'like', 'comment'];
const FILTER_KINDS: Record<Exclude<Filter, 'all'>, NotificationKind[]> = {
  tribe: ['link_request', 'link_accepted'],
  like: ['like'],
  comment: ['comment'],
};

const BANNER_FACES = 4;
/** La place des visages à gauche d'une ligne. */
const FACES = 48;
/** Deux visages qui se chevauchent dans cette place. */
const PAIR = 32;
const REQUEST_FACE = 40;
const THUMB = 48;

type Item = { type: 'section'; section: Section } | { type: 'group'; group: NotificationGroup };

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

/** Le petit rond sur la photo de la personne, qui dit ce qui s'est passé. */
function KindBadge({ kind }: { kind: NotificationKind }) {
  const { colors } = useTheme();
  const Icon = ICONS[kind];
  const tint = kind === 'comment' ? colors.highlight : colors.accent;
  return (
    <View style={[styles.badge, { backgroundColor: colors.surface, borderColor: colors.background }]}>
      <Icon size={12} color={tint} />
    </View>
  );
}

/** Une personne, ou deux qui se chevauchent quand plusieurs ont réagi. */
function Faces({ actors, kind }: { actors: AppNotification['actor'][]; kind: NotificationKind }) {
  const { colors } = useTheme();
  const [first, second] = actors;
  return (
    <View style={styles.rowFaces}>
      {second ? (
        <>
          <View style={styles.faceBack}>
            <Face actor={second} size={PAIR} ring={colors.background} />
          </View>
          <View style={styles.faceFront}>
            <Face actor={first!} size={PAIR} ring={colors.background} />
          </View>
        </>
      ) : (
        <Face actor={first!} size={FACES - 4} ring={colors.background} />
      )}
      <KindBadge kind={kind} />
    </View>
  );
}

/** La miniature de la publication, à droite : la photo, la vidéo, ou les premiers mots d'un texte. */
function PostThumb({ post, uri }: { post: NotificationPost | null; uri: string | undefined }) {
  const { colors } = useTheme();
  if (!post) return null;
  const frame = [styles.thumb, { backgroundColor: colors.surfaceSunken, borderColor: colors.border }];
  if (post.media?.kind === 'image') {
    return (
      <View style={frame}>
        <Image
          source={uri ? { uri } : null}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={150}
          cachePolicy="memory"
        />
      </View>
    );
  }
  if (post.media?.kind === 'video') {
    return (
      <View style={[frame, styles.thumbCenter, { backgroundColor: tokens.color.dark.background }]}>
        <VideoIcon size={20} color={tokens.color.dark.text} />
      </View>
    );
  }
  return (
    <View style={[frame, styles.thumbText]}>
      <Text variant="display" numberOfLines={3} style={[styles.thumbWords, { color: colors.text }]}>
        {post.body}
      </Text>
    </View>
  );
}

/** Une demande de lien, mise en relief tout en haut : on y répond sans quitter l'écran. */
function RequestCard({ request, onProfile }: { request: IncomingRequest; onProfile: () => void }) {
  const { colors } = useTheme();
  const act = usePersonAction();
  const actor = {
    id: request.from.id,
    username: request.from.username,
    displayName: request.from.display_name,
    avatarPath: request.from.avatar_path,
  };
  const name = actor.displayName || actor.username;
  return (
    <View style={[styles.request, { backgroundColor: `${colors.accent}1A`, borderColor: colors.border }]}>
      <Pressable
        onPress={onProfile}
        accessibilityRole="button"
        accessibilityLabel={fr.notifications.text.link_request(name)}
        style={({ pressed }) => [styles.requestWho, { opacity: pressed ? 0.7 : 1 }]}>
        <View style={styles.requestFace}>
          <Face actor={actor} size={REQUEST_FACE} ring={colors.background} />
          <KindBadge kind="link_request" />
        </View>
        <Text variant="caption" style={styles.requestText}>
          <Text variant="caption" style={{ fontFamily: fonts.bodySemibold }}>
            {name}
          </Text>{' '}
          {fr.notifications.groupText.link_request}
        </Text>
      </Pressable>
      <Button
        label={fr.notifications.accept}
        variant="accent"
        loading={act.isPending}
        onPress={() => act.mutate({ action: 'accept', personId: actor.id, requestId: request.id })}
        style={styles.requestButton}
      />
    </View>
  );
}

type RowProps = { group: NotificationGroup; thumbUri: string | undefined; now: Date; onOpen: () => void };

/** Une ligne : qui, quoi, quand, l'extrait du dernier commentaire, et la miniature à droite. */
function GroupRow({ group, thumbUri, now, onOpen }: RowProps) {
  const { colors } = useTheme();
  const { names, others } = actorNames(group.actors);
  const excerpt = latestComment(group);
  const sentence = groupSentence(group);
  const strong = { fontFamily: fonts.bodySemibold, color: colors.text };

  return (
    <Pressable
      onPress={onOpen}
      accessibilityRole="button"
      accessibilityLabel={[
        group.fresh ? fr.notifications.isNew : null,
        sentence,
        excerpt ? fr.notifications.excerpt(excerpt.name, excerpt.body) : null,
      ]
        .filter(Boolean)
        .join('. ')}
      style={({ pressed }) => [styles.row, { opacity: pressed ? 0.7 : 1 }]}>
      {group.fresh ? <View style={[styles.dot, { backgroundColor: colors.accent }]} /> : null}
      <Faces actors={group.actors} kind={group.kind} />
      <View style={styles.rowText}>
        <Text variant="caption" style={[styles.sentence, { color: colors.text }]}>
          {names.map((name, index) => (
            <Text key={index}>
              {index > 0 ? (others > 0 ? ', ' : ` ${fr.notifications.and} `) : ''}
              <Text style={strong}>{name}</Text>
            </Text>
          ))}
          {others > 0 ? ` ${fr.notifications.andOthers(others)}` : ''} {groupAction(group)}
          <Text style={{ color: colors.textMuted }}>
            {' '}
            ·{'\u00a0'}
            {shortAgo(group.latest.createdAt, now)}
          </Text>
        </Text>
        {excerpt ? (
          <Text variant="caption" tone="muted" numberOfLines={group.actors.length > 1 ? 1 : 2}>
            {group.actors.length > 1 ? (
              <Text style={{ fontFamily: fonts.bodySemibold }}>{excerpt.name} : </Text>
            ) : null}
            « {excerpt.body} »
          </Text>
        ) : null}
      </View>
      <PostThumb post={group.latest.post} uri={thumbUri} />
    </Pressable>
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
  // Les demandes de lien ont leur carte en haut : elles ne se répètent pas dans la liste.
  const shown = all.filter(
    (item) => item.kind !== 'link_request' && (filter === 'all' || FILTER_KINDS[filter].includes(item.kind)),
  );
  const pending = filter === 'all' || filter === 'tribe' ? (requests.data ?? []) : [];
  const now = new Date();
  const groups = groupNotifications(shown, now);
  const items: Item[] = [];
  for (const group of groups) {
    const previous = items[items.length - 1];
    const section = previous?.type === 'group' ? previous.group.section : previous?.section;
    if (section !== group.section) items.push({ type: 'section', section: group.section });
    items.push({ type: 'group', group });
  }
  const photoPaths = [
    ...new Set(
      groups.flatMap((group) =>
        group.latest.post?.media?.kind === 'image' ? [group.latest.post.media.path] : [],
      ),
    ),
  ].sort();
  const thumbs = useMediaUrls(photoPaths);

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
      {pending.map((request) => (
        <RequestCard key={request.id} request={request} onProfile={() => openPerson(request.from.id)} />
      ))}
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
        data={items}
        keyExtractor={(item) => (item.type === 'section' ? `section:${item.section}` : item.group.key)}
        renderItem={({ item }) =>
          item.type === 'section' ? (
            <Text variant="bodyStrong" accessibilityRole="header" style={styles.section}>
              {fr.notifications.sections[item.section]}
            </Text>
          ) : (
            <GroupRow
              group={item.group}
              now={now}
              thumbUri={
                item.group.latest.post?.media ? thumbs.data?.[item.group.latest.post.media.path] : undefined
              }
              onOpen={() => open(item.group.latest)}
            />
          )
        }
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
          ) : all.length > 0 && pending.length === 0 ? (
            <Text tone="muted" style={styles.note}>
              {fr.notifications.filterEmpty}
            </Text>
          ) : all.length > 0 ? undefined : (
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
  section: { paddingTop: space[2], paddingBottom: space[3] },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: space[3], paddingBottom: space[5] },
  dot: { position: 'absolute', left: -13, top: 19, width: 8, height: 8, borderRadius: 4 },
  rowFaces: { width: FACES, height: FACES },
  faceBack: { position: 'absolute', left: 0, top: 0 },
  faceFront: { position: 'absolute', right: 0, bottom: 0 },
  badge: {
    position: 'absolute',
    right: -3,
    bottom: -3,
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: { flex: 1, gap: 3, paddingTop: 2 },
  sentence: { fontSize: 14.5, lineHeight: 20 },
  thumb: { width: THUMB, height: THUMB, borderRadius: radius.md, borderWidth: 1, overflow: 'hidden' },
  thumbCenter: { alignItems: 'center', justifyContent: 'center' },
  thumbText: { padding: 4, alignItems: 'center', justifyContent: 'center' },
  thumbWords: { fontSize: 11, lineHeight: 12, textAlign: 'center' },
  request: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    paddingVertical: space[2] + 2,
    paddingHorizontal: space[3],
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  requestWho: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space[3] },
  requestFace: { width: REQUEST_FACE + 4, height: REQUEST_FACE + 4 },
  requestText: { flex: 1 },
  requestButton: { minHeight: 36, paddingHorizontal: space[4] },
  note: { gap: space[4], paddingTop: space[6] },
  empty: { alignItems: 'center', gap: space[2], paddingHorizontal: space[2] },
  emptyTitle: { fontFamily: fonts.headingHeavy, fontSize: 26, lineHeight: 30, textAlign: 'center' },
  emptyBody: { textAlign: 'center', maxWidth: 320 },
  bandeau: { borderWidth: 1, borderRadius: radius.lg, overflow: 'hidden' },
  bandeauDecor: { height: BANDEAU },
  bandeauTexte: { gap: space[1], paddingHorizontal: space[4], paddingVertical: space[3] },
});
