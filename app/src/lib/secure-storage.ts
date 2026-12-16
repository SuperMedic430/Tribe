// Stockage de la session dans le trousseau du téléphone (Keychain sur iOS, Keystore sur Android).
//
// Une session Supabase dépasse la taille qu'un élément du trousseau accepte de façon fiable
// (2 048 octets). On la découpe donc en morceaux, tous chiffrés par le trousseau. Rien n'est
// jamais écrit en clair sur le téléphone.

export type KeyValueStore = {
  getItemAsync(key: string): Promise<string | null>;
  setItemAsync(key: string, value: string): Promise<void>;
  deleteItemAsync(key: string): Promise<void>;
};

/** Interface attendue par supabase-js pour garder la session. */
export type SessionStorage = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
};

// Nombre de caractères par morceau. Un caractère pèse au plus 4 octets en UTF-8 :
// 500 caractères font donc 2 000 octets au maximum, sous la limite de 2 048.
export const CHUNK_SIZE = 500;

// Le trousseau n'accepte que des lettres, chiffres, « . », « - » et « _ » dans un nom de clé.
function safeKey(key: string): string {
  return key.replace(/[^a-zA-Z0-9._-]/g, '_');
}

const countKey = (key: string) => `${safeKey(key)}.n`;
const chunkKey = (key: string, index: number) => `${safeKey(key)}.${index}`;

export function createChunkedSecureStorage(store: KeyValueStore): SessionStorage {
  async function readCount(key: string): Promise<number> {
    const raw = await store.getItemAsync(countKey(key));
    const count = raw === null ? 0 : Number.parseInt(raw, 10);
    return Number.isInteger(count) && count > 0 ? count : 0;
  }

  async function removeItem(key: string): Promise<void> {
    const count = await readCount(key);
    await store.deleteItemAsync(countKey(key));
    await Promise.all(
      Array.from({ length: count }, (_, index) => store.deleteItemAsync(chunkKey(key, index))),
    );
  }

  return {
    async getItem(key) {
      const count = await readCount(key);
      if (count === 0) return null;
      const chunks = await Promise.all(
        Array.from({ length: count }, (_, index) => store.getItemAsync(chunkKey(key, index))),
      );
      // Une session incomplète est inutilisable : on préfère la considérer absente.
      if (chunks.some((chunk) => chunk === null)) return null;
      return chunks.join('');
    },

    async setItem(key, value) {
      const previous = await readCount(key);
      // Array.from(value) découpe par caractère entier, jamais au milieu d'un caractère.
      const characters = Array.from(value);
      const chunks: string[] = [];
      for (let i = 0; i < characters.length; i += CHUNK_SIZE) {
        chunks.push(characters.slice(i, i + CHUNK_SIZE).join(''));
      }
      // On efface d'abord le compteur : si l'écriture est interrompue, la lecture renvoie « absent »
      // plutôt qu'un mélange d'ancienne et de nouvelle session.
      await store.deleteItemAsync(countKey(key));
      await Promise.all(chunks.map((chunk, index) => store.setItemAsync(chunkKey(key, index), chunk)));
      await Promise.all(
        Array.from({ length: Math.max(0, previous - chunks.length) }, (_, offset) =>
          store.deleteItemAsync(chunkKey(key, chunks.length + offset)),
        ),
      );
      await store.setItemAsync(countKey(key), String(chunks.length));
    },

    removeItem,
  };
}
