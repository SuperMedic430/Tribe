import type { RelationshipStatus } from './api';

// Ce qu'on propose sur le profil d'une personne, selon où on en est avec elle.
// Garder cette décision ici, hors de l'écran, permet de la tester sans rien afficher.

export type PersonAction = 'request' | 'cancel' | 'accept' | 'decline' | 'remove' | 'block' | 'unblock';

export function actionsFor(status: RelationshipStatus): PersonAction[] {
  switch (status) {
    case 'self':
      return [];
    case 'linked':
      return ['remove', 'block'];
    case 'request_sent':
      return ['cancel', 'block'];
    case 'request_received':
      return ['accept', 'decline', 'block'];
    case 'blocked':
      return ['unblock'];
    case 'none':
      return ['request', 'block'];
  }
}

/** Combien de places il reste, sans jamais descendre sous zéro. */
export function spotsLeft(members: number, max: number): number {
  return Math.max(0, max - members);
}

/** La recherche ne part qu'à partir de 2 caractères utiles (sans le « @ » ni les espaces). */
export const MIN_SEARCH_LENGTH = 2;

export function cleanSearch(input: string): string {
  return input.trim().replace(/^@+/, '').trim();
}

export function canSearch(input: string): boolean {
  return Array.from(cleanSearch(input)).length >= MIN_SEARCH_LENGTH;
}
