import { fr } from '@/i18n/fr';

import type { AppNotification, NotificationKind, NotificationPost } from './api';

/**
 * Une ligne de l'écran Notifications. Les J'aime d'une même publication ne font qu'une ligne, et
 * les commentaires d'une même publication aussi : 20 commentaires ne font pas 20 lignes. Les
 * nouvelles et les déjà vues ne se mélangent pas, et un groupe ne traverse pas deux sections
 * (Aujourd'hui, Cette semaine, Plus tôt). Les demandes et les liens acceptés restent seuls.
 */
export type NotificationGroup = {
  key: string;
  kind: NotificationKind;
  /** Les notifications du groupe, de la plus récente à la plus ancienne. */
  items: AppNotification[];
  /** Les personnes, une seule fois chacune, de la plus récente à la plus ancienne. */
  actors: AppNotification['actor'][];
  latest: AppNotification;
  fresh: boolean;
  section: Section;
};

export type Section = 'today' | 'week' | 'earlier';
export const SECTIONS: Section[] = ['today', 'week', 'earlier'];

const DAY = 24 * 60 * 60 * 1000;

function startOfDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

export function sectionOf(iso: string, now: Date): Section {
  const time = new Date(iso).getTime();
  const today = startOfDay(now);
  if (time >= today) return 'today';
  if (time >= today - 6 * DAY) return 'week';
  return 'earlier';
}

const GROUPED: NotificationKind[] = ['like', 'comment'];

export function groupNotifications(list: AppNotification[], now: Date): NotificationGroup[] {
  const groups: NotificationGroup[] = [];
  const byKey = new Map<string, NotificationGroup>();
  // La liste arrive de la plus récente à la plus ancienne : chaque groupe prend la place de sa plus récente.
  for (const item of list) {
    const section = sectionOf(item.createdAt, now);
    const fresh = !item.read;
    const key =
      GROUPED.includes(item.kind) && item.postId
        ? `${item.kind}:${item.postId}:${fresh ? 'new' : section}`
        : item.id;
    const group = byKey.get(key);
    if (group) {
      group.items.push(item);
      if (!group.actors.some((actor) => actor.id === item.actor.id)) group.actors.push(item.actor);
      continue;
    }
    const created: NotificationGroup = {
      key,
      kind: item.kind,
      items: [item],
      actors: [item.actor],
      latest: item,
      fresh,
      // Un groupe de nouvelles se range où se trouve sa plus récente.
      section,
    };
    byKey.set(key, created);
    groups.push(created);
  }
  return groups;
}

function nameOf(actor: AppNotification['actor']): string {
  return actor.displayName || actor.username;
}

/** « Julie », « Julie et Marc », « Julie, Marc et 18 autres ». */
export function actorNames(actors: AppNotification['actor'][]): { names: string[]; others: number } {
  if (actors.length <= 2) return { names: actors.map(nameOf), others: 0 };
  return { names: actors.slice(0, 2).map(nameOf), others: actors.length - 2 };
}

export type PostNoun = 'photo' | 'photos' | 'video' | 'text' | 'post';

export function postNoun(post: NotificationPost | null): PostNoun {
  if (!post) return 'post';
  if (!post.media) return post.body ? 'text' : 'post';
  return post.media.kind === 'video' ? 'video' : 'photo';
}

/** La fin de la phrase, après les noms : « ont commenté ta photo. » */
export function groupAction(group: NotificationGroup): string {
  const plural = group.actors.length > 1;
  const noun = fr.notifications.nouns[postNoun(group.latest.post)];
  switch (group.kind) {
    case 'like':
      return fr.notifications.groupText.like(plural, noun);
    case 'comment':
      return fr.notifications.groupText.comment(plural, noun);
    case 'link_request':
      return fr.notifications.groupText.link_request;
    case 'link_accepted':
      return fr.notifications.groupText.link_accepted;
  }
}

/** Toute la phrase, pour les lecteurs d'écran. */
export function groupSentence(group: NotificationGroup): string {
  const { names, others } = actorNames(group.actors);
  const who =
    others > 0
      ? `${names.join(', ')} ${fr.notifications.andOthers(others)}`
      : names.join(` ${fr.notifications.and} `);
  return `${who} ${groupAction(group)}`;
}

/** Le commentaire le plus récent du groupe, avec son auteur, pour l'extrait. */
export function latestComment(group: NotificationGroup): { name: string; body: string } | null {
  if (group.kind !== 'comment') return null;
  const item = group.items.find((entry) => entry.commentBody);
  if (!item?.commentBody) return null;
  return { name: nameOf(item.actor), body: item.commentBody.replace(/\s+/g, ' ').trim() };
}

const weekday = new Intl.DateTimeFormat('fr-CA', { weekday: 'long' });
const shortDate = new Intl.DateTimeFormat('fr-CA', { day: 'numeric', month: 'short' });

/** « à l'instant », « 12 min », « 3 h », « mardi », « 2 déc. ». */
export function shortAgo(iso: string, now: Date): string {
  const date = new Date(iso);
  const time = date.getTime();
  if (Number.isNaN(time)) return '';
  const minutes = Math.floor((now.getTime() - time) / 60000);
  if (minutes < 1) return fr.notifications.ago.now;
  if (minutes < 60) return fr.notifications.ago.minutes(minutes);
  if (minutes < 24 * 60) return fr.notifications.ago.hours(Math.floor(minutes / 60));
  if (sectionOf(iso, now) === 'week') return weekday.format(date);
  return shortDate.format(date);
}
