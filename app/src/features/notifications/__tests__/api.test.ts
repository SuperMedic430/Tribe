import { fetchNotifications, fetchUnreadCount, markAllRead } from '../api';

type Result = { data?: unknown; count?: number | null; error: unknown };

let result: Result = { data: [], error: null };
const calls: string[] = [];

function query() {
  const chain = {
    select: (_columns: string, options?: { head?: boolean }) => {
      calls.push(options?.head ? 'select:head' : 'select');
      return chain;
    },
    order: () => chain,
    limit: (size: number) => {
      calls.push(`limit:${size}`);
      return chain;
    },
    is: (column: string, value: unknown) => {
      calls.push(`is:${column}=${String(value)}`);
      return chain;
    },
    then: (resolve: (value: Result) => unknown) => Promise.resolve(result).then(resolve),
  };
  return chain;
}

const mockSupabase = {
  from: (table: string) => {
    calls.push(`from:${table}`);
    return query();
  },
  rpc: jest.fn(async (name: string) => {
    calls.push(`rpc:${name}`);
    return result;
  }),
};

jest.mock('@/lib/supabase', () => ({ getSupabase: () => mockSupabase }));

beforeEach(() => {
  calls.length = 0;
  result = { data: [], error: null };
});

const row = {
  id: 'n1',
  kind: 'like',
  created_at: '2026-12-16T12:00:00Z',
  read_at: null,
  post_id: 'p1',
  actor_id: 'u2',
  actor: { username: 'bob', display_name: 'Bob', avatar_path: null },
  post: {
    body: '',
    post_media: [
      { kind: 'image', storage_path: 'u1/p1/b.jpg', position: 1 },
      { kind: 'image', storage_path: 'u1/p1/a.jpg', position: 0 },
    ],
  },
  comment: null,
};

describe('fetchNotifications', () => {
  it('rend les notifications avec leur auteur et leur état lu ou non', async () => {
    result = { data: [row, { ...row, id: 'n2', read_at: '2026-12-16T12:05:00Z' }], error: null };
    const list = await fetchNotifications();
    expect(list).toEqual([
      {
        id: 'n1',
        kind: 'like',
        createdAt: '2026-12-16T12:00:00Z',
        read: false,
        actor: { id: 'u2', username: 'bob', displayName: 'Bob', avatarPath: null },
        postId: 'p1',
        post: { body: '', media: { kind: 'image', path: 'u1/p1/a.jpg' } },
        commentBody: null,
      },
      expect.objectContaining({ id: 'n2', read: true }),
    ]);
    expect(calls).toContain('from:notifications');
    expect(calls).toContain('limit:150');
  });

  it('cache une notification dont l’auteur n’est plus visible', async () => {
    result = {
      data: [
        { ...row, actor: null },
        { ...row, id: 'n2' },
      ],
      error: null,
    };
    expect((await fetchNotifications()).map((item) => item.id)).toEqual(['n2']);
  });

  it('remonte l’erreur de la base', async () => {
    result = { data: null, error: new Error('refus') };
    await expect(fetchNotifications()).rejects.toThrow('refus');
  });
});

describe('fetchUnreadCount', () => {
  it('compte seulement les non lues, sans télécharger les lignes', async () => {
    result = { count: 4, error: null };
    expect(await fetchUnreadCount()).toBe(4);
    expect(calls).toEqual(['from:notifications', 'select:head', 'is:read_at=null']);
  });

  it('vaut zéro quand la base ne rend pas de compte', async () => {
    result = { count: null, error: null };
    expect(await fetchUnreadCount()).toBe(0);
  });
});

describe('markAllRead', () => {
  it('passe par la fonction de la base', async () => {
    await markAllRead();
    expect(calls).toEqual(['rpc:mark_notifications_read']);
  });

  it('remonte l’erreur', async () => {
    result = { error: new Error('hors ligne') };
    await expect(markAllRead()).rejects.toThrow('hors ligne');
  });
});
