import * as SecureStore from 'expo-secure-store';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';

// « Tu es à jour » : dans le fil, une ligne sépare ce qui est nouveau de ce que j'ai déjà vu.
// On retient, sur le téléphone seulement, la date de la publication la plus récente que j'avais
// sous les yeux la dernière fois que je suis descendu jusqu'à ce que je connaissais déjà.
// Rien n'est envoyé à la base : personne ne sait ce que j'ai vu, ni quand.

type Dated = { createdAt: string };

/**
 * La place de la ligne : l'index de la première publication déjà vue. -1 s'il n'y a pas de ligne
 * à montrer (rien de retenu, rien de nouveau, ou la limite n'est pas encore chargée).
 */
export function caughtUpIndex(posts: readonly Dated[], seenUntil: string | null): number {
  if (!seenUntil) return -1;
  const limit = Date.parse(seenUntil);
  if (Number.isNaN(limit)) return -1;
  const index = posts.findIndex((post) => Date.parse(post.createdAt) <= limit);
  // À l'index 0, il n'y a rien de nouveau au-dessus : pas de ligne.
  return index > 0 ? index : -1;
}

/** La date la plus récente des deux. */
export function latest(a: string | null, b: string | null): string | null {
  if (!a) return b;
  if (!b) return a;
  return Date.parse(b) > Date.parse(a) ? b : a;
}

// Le trousseau n'accepte que des lettres, chiffres, « . », « - » et « _ » dans un nom de clé.
const storageKey = (userId: string) => `tribe.fil.vu.${userId.replace(/[^a-zA-Z0-9._-]/g, '_')}`;

export async function readSeenUntil(userId: string): Promise<string | null> {
  // Sur le web (aperçu pendant le développement), la mémoire du navigateur suffit.
  if (Platform.OS === 'web') return globalThis.localStorage?.getItem(storageKey(userId)) ?? null;
  return SecureStore.getItemAsync(storageKey(userId));
}

export async function writeSeenUntil(userId: string, seenUntil: string): Promise<void> {
  if (Platform.OS === 'web') {
    globalThis.localStorage?.setItem(storageKey(userId), seenUntil);
    return;
  }
  await SecureStore.setItemAsync(storageKey(userId), seenUntil);
}

/**
 * Suit ce que j'ai déjà vu dans le fil.
 * - `seenUntil` : la limite montrée pendant cette visite. Elle ne bouge pas pendant qu'on lit.
 * - `markCaughtUp` : à appeler quand la ligne (ou ce qui est dessous) arrive à l'écran : la
 *   prochaine fois, tout ce qui est chargé maintenant comptera comme déjà vu.
 * - `restart` : une nouvelle visite commence (retour dans l'app, fil rafraîchi).
 */
export function useCaughtUp(userId: string | undefined, newest: string | null) {
  const [seenUntil, setSeenUntil] = useState<string | null>(null);
  // Ce qui est retenu sur le téléphone ; undefined tant qu'on ne l'a pas lu.
  const stored = useRef<string | null | undefined>(undefined);
  const newestRef = useRef(newest);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    newestRef.current = newest;
  }, [newest]);

  const save = useCallback(
    (value: string | null) => {
      if (!userId || !value || value === stored.current) return;
      stored.current = value;
      // Si l'écriture échoue, la ligne sera seulement un peu plus bas la prochaine fois.
      void writeSeenUntil(userId, value).catch(() => undefined);
    },
    [userId],
  );

  useEffect(() => {
    if (!userId) return;
    let alive = true;
    readSeenUntil(userId)
      .catch(() => null)
      .then((value) => {
        if (!alive) return;
        stored.current = value;
        setSeenUntil(value);
        setReady(true);
      });
    return () => {
      alive = false;
    };
  }, [userId]);

  // Toute première visite : rien à comparer. Ce qui est là aujourd'hui comptera comme vu.
  useEffect(() => {
    if (ready && stored.current === null && newest) save(newest);
  }, [ready, newest, save]);

  const markCaughtUp = useCallback(() => {
    if (stored.current === undefined) return;
    save(latest(stored.current, newestRef.current));
  }, [save]);

  const restart = useCallback(() => {
    if (stored.current !== undefined) setSeenUntil(stored.current);
  }, []);

  return { seenUntil, markCaughtUp, restart };
}
