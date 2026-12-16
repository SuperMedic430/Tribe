import { fetchProfileByUsername } from '../api';

let result: { data: unknown; error: unknown } = { data: null, error: null };
const filters: string[] = [];

const mockSupabase = {
  from: (table: string) => ({
    select: () => ({
      eq: (column: string, value: string) => {
        filters.push(`${table}.${column}=${value}`);
        return { maybeSingle: async () => result };
      },
    }),
  }),
};

jest.mock('@/lib/supabase', () => ({ getSupabase: () => mockSupabase }));

beforeEach(() => {
  filters.length = 0;
  result = { data: null, error: null };
});

describe('fetchProfileByUsername', () => {
  it('cherche le nom exact', async () => {
    result = { data: { id: 'u2', username: 'marie.t', onboarded_at: '2026-12-01T00:00:00Z' }, error: null };
    expect(await fetchProfileByUsername('marie.t')).toMatchObject({ id: 'u2' });
    expect(filters).toEqual(['profiles.username=marie.t']);
  });

  it('rend null pour un inconnu ou un profil pas encore créé', async () => {
    expect(await fetchProfileByUsername('personne')).toBeNull();
    result = { data: { id: 'u3', username: 'user_abc', onboarded_at: null }, error: null };
    expect(await fetchProfileByUsername('user_abc')).toBeNull();
  });

  it('remonte l’erreur de la base', async () => {
    result = { data: null, error: new Error('hors ligne') };
    await expect(fetchProfileByUsername('marie.t')).rejects.toThrow('hors ligne');
  });
});
