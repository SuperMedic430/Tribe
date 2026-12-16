import { CHUNK_SIZE, createChunkedSecureStorage, type KeyValueStore } from '../secure-storage';

function memoryStore() {
  const data = new Map<string, string>();
  const store: KeyValueStore = {
    getItemAsync: async (key) => data.get(key) ?? null,
    setItemAsync: async (key, value) => {
      // Mêmes contraintes que le trousseau du téléphone.
      if (!/^[a-zA-Z0-9._-]+$/.test(key)) throw new Error(`clé refusée : ${key}`);
      if (Buffer.byteLength(value, 'utf8') > 2048) throw new Error('valeur trop grande');
      data.set(key, value);
    },
    deleteItemAsync: async (key) => {
      data.delete(key);
    },
  };
  return { data, store };
}

describe('createChunkedSecureStorage', () => {
  it('renvoie null quand rien n’est enregistré', async () => {
    const storage = createChunkedSecureStorage(memoryStore().store);
    expect(await storage.getItem('session')).toBeNull();
  });

  it('garde une petite valeur', async () => {
    const storage = createChunkedSecureStorage(memoryStore().store);
    await storage.setItem('session', 'bonjour');
    expect(await storage.getItem('session')).toBe('bonjour');
  });

  it('découpe une grande session sans dépasser la limite du trousseau', async () => {
    const { data, store } = memoryStore();
    const storage = createChunkedSecureStorage(store);
    const session = JSON.stringify({ access_token: 'a'.repeat(5000), user: { name: 'Zoé 🔥'.repeat(300) } });
    await storage.setItem('sb-projet-auth-token', session);
    expect(await storage.getItem('sb-projet-auth-token')).toBe(session);
    expect(data.size).toBeGreaterThan(2);
  });

  it('ne coupe jamais un caractère en deux', async () => {
    const storage = createChunkedSecureStorage(memoryStore().store);
    const value = '🔥'.repeat(CHUNK_SIZE + 7);
    await storage.setItem('k', value);
    expect(await storage.getItem('k')).toBe(value);
  });

  it('ne laisse aucun reste quand la valeur rétrécit ou est supprimée', async () => {
    const { data, store } = memoryStore();
    const storage = createChunkedSecureStorage(store);
    await storage.setItem('k', 'x'.repeat(CHUNK_SIZE * 4));
    await storage.setItem('k', 'court');
    expect(await storage.getItem('k')).toBe('court');
    expect(data.size).toBe(2);
    await storage.removeItem('k');
    expect(data.size).toBe(0);
    expect(await storage.getItem('k')).toBeNull();
  });

  it('considère une session incomplète comme absente', async () => {
    const { data, store } = memoryStore();
    const storage = createChunkedSecureStorage(store);
    await storage.setItem('k', 'x'.repeat(CHUNK_SIZE * 3));
    data.delete('k.1');
    expect(await storage.getItem('k')).toBeNull();
  });

  it('accepte les clés avec des caractères que le trousseau refuse', async () => {
    const storage = createChunkedSecureStorage(memoryStore().store);
    await storage.setItem('sb:projet/auth token', 'ok');
    expect(await storage.getItem('sb:projet/auth token')).toBe('ok');
  });
});
