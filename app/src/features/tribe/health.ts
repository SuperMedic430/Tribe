import type { MemberActivity } from './api';

// Santé de la tribu : on ne montre jamais de chiffres, seulement les personnes avec qui
// on n'échange plus. La base compte sur 90 jours ; ici on décide qui apparaît.

/** Un lien récent n'a pas encore eu le temps de vivre : on attend avant de le signaler. */
export const QUIET_AFTER_DAYS = 90;
export const QUIET_LIST_MAX = 10;

const DAY = 24 * 60 * 60 * 1000;

/**
 * Les membres sans aucun échange sur la période, liés depuis assez longtemps,
 * du lien le plus ancien au plus récent.
 */
export function quietMemberIds(activity: MemberActivity[], now: Date): string[] {
  const limit = now.getTime() - QUIET_AFTER_DAYS * DAY;
  return activity
    .filter((row) => row.interactions === 0 && new Date(row.linkedSince).getTime() <= limit)
    .sort((a, b) => new Date(a.linkedSince).getTime() - new Date(b.linkedSince).getTime())
    .slice(0, QUIET_LIST_MAX)
    .map((row) => row.memberId);
}
