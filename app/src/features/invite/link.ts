import { normalizeUsername, USERNAME_PATTERN } from '@/features/profile/validation';

// Le lien d'invitation d'une personne mène à son profil : « …/u/<nom d'utilisateur> ».
// Il ne donne aucun droit : ouvrir le lien montre le profil, et il faut encore envoyer une
// demande que l'autre accepte. Il ne révèle rien de plus que la recherche par nom d'utilisateur.

const APP_SCHEME = 'tribe://';

/**
 * L'adresse de base des liens. Tant que le site n'existe pas, le lien ouvre l'app directement
 * (tribe://). Avec EXPO_PUBLIC_INVITE_BASE_URL (https), il passera par le site, qui pourra
 * envoyer vers le store les gens qui n'ont pas encore l'app.
 */
export function inviteBase(source: string | undefined = process.env.EXPO_PUBLIC_INVITE_BASE_URL): string {
  const value = source?.trim();
  if (!value) return APP_SCHEME;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:') return APP_SCHEME;
    return `${url.origin}/`;
  } catch {
    return APP_SCHEME;
  }
}

export function inviteLink(username: string, base: string = inviteBase()): string {
  return `${base}u/${encodeURIComponent(username)}`;
}

/**
 * Le lien d'une publication : « …/publication/<id> ». Comme le lien d'invitation, il ne donne aucun
 * droit : seules les personnes de la tribu de l'auteur peuvent voir la publication en l'ouvrant.
 */
export function postLink(postId: string, base: string = inviteBase()): string {
  return `${base}publication/${encodeURIComponent(postId)}`;
}

/** Le nom d'utilisateur contenu dans un lien d'invitation, ou null si ce n'en est pas un. */
export function parseInviteLink(link: string | null | undefined): string | null {
  if (!link) return null;
  const match = /^(?:tribe:\/\/\/?|https:\/\/[^/?#]+\/)u\/([^/?#]+)\/?(?:[?#].*)?$/i.exec(link.trim());
  if (!match?.[1]) return null;
  let raw: string;
  try {
    raw = decodeURIComponent(match[1]);
  } catch {
    return null;
  }
  return usernameFromParam(raw);
}

/** Valide ce qui arrive par l'adresse avant de l'envoyer à la base. */
export function usernameFromParam(param: unknown): string | null {
  if (typeof param !== 'string') return null;
  const username = normalizeUsername(param);
  return USERNAME_PATTERN.test(username) ? username : null;
}

// Un lien ouvert avant d'être connecté : on le garde le temps de la connexion (en mémoire seulement).
let pending: string | null = null;

export function rememberInvite(username: string): void {
  pending = username;
}

export function takePendingInvite(): string | null {
  const value = pending;
  pending = null;
  return value;
}
