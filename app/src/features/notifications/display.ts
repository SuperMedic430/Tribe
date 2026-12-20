import { fr } from '@/i18n/fr';

import type { AppNotification } from './api';

/** La phrase d'une notification, avec le nom de la personne. */
export function notificationText(notification: Pick<AppNotification, 'kind' | 'actor'>): string {
  const name = notification.actor.displayName || notification.actor.username;
  return fr.notifications.text[notification.kind](name);
}

export type NotificationTarget =
  { screen: 'tribe' } | { screen: 'person'; id: string } | { screen: 'post'; id: string };

/** Où mène une notification quand on la touche. */
export function notificationTarget(
  notification: Pick<AppNotification, 'kind' | 'actor' | 'postId'>,
): NotificationTarget {
  switch (notification.kind) {
    case 'link_request':
      return { screen: 'tribe' };
    case 'link_accepted':
      return { screen: 'person', id: notification.actor.id };
    case 'like':
    case 'comment':
      return notification.postId
        ? { screen: 'post', id: notification.postId }
        : { screen: 'person', id: notification.actor.id };
  }
}

export function isToday(iso: string, now: Date): boolean {
  const date = new Date(iso);
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  );
}

/** Les personnes qui ont pensé à moi aujourd'hui : un J'aime, un commentaire, un lien accepté. */
export function thoughtOfMeToday(notifications: AppNotification[], now: Date): AppNotification['actor'][] {
  const seen = new Map<string, AppNotification['actor']>();
  for (const notification of notifications) {
    if (notification.kind === 'link_request') continue;
    if (!isToday(notification.createdAt, now)) continue;
    if (!seen.has(notification.actor.id)) seen.set(notification.actor.id, notification.actor);
  }
  return [...seen.values()];
}
