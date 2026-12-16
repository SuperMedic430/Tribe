import { deleteAccount, uploadAvatar } from '../api';

const calls: string[] = [];
const files: Record<string, { id: string | null; name: string }[]> = {
  avatars: [{ id: '1', name: 'avatar-1.jpg' }],
  posts: [
    { id: '2', name: 'p.jpg' },
    { id: null, name: 'dossier' },
  ],
};

const mockSupabase = {
  storage: {
    from: (bucket: string) => ({
      list: jest.fn(async (folder: string) => {
        calls.push(`list ${bucket}/${folder}`);
        return { data: files[bucket] ?? [], error: null };
      }),
      remove: jest.fn(async (paths: string[]) => {
        calls.push(`remove ${bucket} ${paths.join(',')}`);
        files[bucket] = (files[bucket] ?? []).filter((entry) => entry.id === null);
        return { data: [], error: null };
      }),
      upload: jest.fn(
        async (path: string, _body: ArrayBuffer, options: { contentType: string; upsert: boolean }) => {
          calls.push(`upload ${bucket} ${path} ${options.contentType} upsert=${String(options.upsert)}`);
          return { data: { path }, error: null };
        },
      ),
    }),
  },
  rpc: jest.fn(async (name: string) => {
    calls.push(`rpc ${name}`);
    return { data: null, error: null };
  }),
  auth: {
    signOut: jest.fn(async ({ scope }: { scope: string }) => {
      calls.push(`signOut ${scope}`);
      return { error: null };
    }),
  },
};

jest.mock('@/lib/supabase', () => ({ getSupabase: () => mockSupabase }));

beforeEach(() => {
  calls.length = 0;
});

describe('deleteAccount', () => {
  it('efface les fichiers de la personne, puis le compte, puis la session du téléphone', async () => {
    await deleteAccount('uid');
    expect(calls).toEqual([
      'list avatars/uid',
      'remove avatars uid/avatar-1.jpg',
      'list avatars/uid',
      'list posts/uid',
      'remove posts uid/p.jpg',
      'list posts/uid',
      'rpc delete_account',
      'signOut local',
    ]);
  });

  it('ne supprime pas le compte si l’effacement des fichiers échoue', async () => {
    const failing = jest.spyOn(mockSupabase.storage, 'from').mockReturnValueOnce({
      list: jest.fn(async () => ({ data: null, error: new Error('panne') })),
    } as never);
    await expect(deleteAccount('uid')).rejects.toThrow('panne');
    expect(calls).not.toContain('rpc delete_account');
    failing.mockRestore();
  });
});

describe('uploadAvatar', () => {
  it('range la photo dans le dossier de la personne et retire l’ancienne', async () => {
    const path = await uploadAvatar('uid', new ArrayBuffer(4), 'uid/avatar-0.jpg');
    expect(path).toMatch(/^uid\/avatar-\d+\.jpg$/);
    expect(calls[0]).toMatch(/^upload avatars uid\/avatar-\d+\.jpg image\/jpeg upsert=false$/);
    expect(calls[1]).toBe('remove avatars uid/avatar-0.jpg');
  });
});
