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
