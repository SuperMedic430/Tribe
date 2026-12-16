import { createPost, discardUploads, fetchPostsBy, signedMediaUrls, uploadMedia } from '../api';
import { formatPostDate, mediaAspectRatio } from '../display';
import type { DraftMedia } from '../rules';

const calls: string[] = [];
let rpcArgs: unknown = null;
let rows: unknown[] = [];
let signed: { path: string | null; signedUrl: string }[] = [];
let uploadError: unknown = null;

const mockSupabase = {
  storage: {
    from: (bucket: string) => ({
      upload: async (path: string, body: ArrayBuffer, options: { contentType: string; upsert: boolean }) => {
        calls.push(
          `upload ${bucket} ${path} ${options.contentType} ${body.byteLength}o upsert=${String(options.upsert)}`,
        );
        return { data: uploadError ? null : { path }, error: uploadError };
      },
      remove: async (paths: string[]) => {
        calls.push(`remove ${bucket} ${paths.join(',')}`);
        return { data: [], error: null };
      },
      createSignedUrls: async (paths: string[], seconds: number) => {
        calls.push(`sign ${bucket} ${paths.join(',')} ${seconds}s`);
        return { data: signed, error: null };
      },
    }),
  },
  rpc: async (name: string, args: unknown) => {
    calls.push(`rpc ${name}`);
    rpcArgs = args;
    return { data: null, error: null };
  },
  from: (table: string) => {
    const chain = {
      select: () => chain,
      eq: (column: string, value: string) => {
        calls.push(`${table} ${column}=${value}`);
        return chain;
      },
      order: (column: string, options: { ascending: boolean }) => {
        calls.push(`ordre ${column} ${options.ascending ? 'croissant' : 'décroissant'}`);
        return chain;
      },
      limit: async () => ({ data: rows, error: null }),
    };
    return chain;
  },
};

jest.mock('@/lib/supabase', () => ({ getSupabase: () => mockSupabase }));

const photo: DraftMedia = { slot: 2, kind: 'image', uri: 'file:///a.jpg', width: 1200, height: 900 };
const clip: DraftMedia = {
  slot: 0,
  kind: 'video',
  uri: 'file:///c.mov',
  width: 720,
  height: 1280,
  durationSeconds: 12.5,
  mimeType: 'video/quicktime',
};

beforeEach(() => {
  calls.length = 0;
  rpcArgs = null;
  rows = [];
  signed = [];
  uploadError = null;
  global.fetch = jest.fn(async () => ({
    arrayBuffer: async () => new ArrayBuffer(8),
  })) as unknown as typeof fetch;
});

describe('uploadMedia', () => {
  it('envoie une photo dans le dossier de la publication', async () => {
    expect(await uploadMedia('moi', 'post', photo)).toEqual({
      kind: 'image',
      path: 'moi/post/2.jpg',
      width: 1200,
      height: 900,
    });
    expect(calls).toEqual(['upload posts moi/post/2.jpg image/jpeg 8o upsert=true']);
  });

  it('joint la durée d’une vidéo', async () => {
    expect(await uploadMedia('moi', 'post', clip)).toEqual({
      kind: 'video',
      path: 'moi/post/0.mov',
      width: 720,
      height: 1280,
      duration: 12.5,
    });
    expect(calls).toEqual(['upload posts moi/post/0.mov video/quicktime 8o upsert=true']);
  });

  it('laisse remonter un refus du stockage', async () => {
    uploadError = { message: 'trop lourd' };
    await expect(uploadMedia('moi', 'post', photo)).rejects.toEqual({ message: 'trop lourd' });
  });
});

describe('createPost', () => {
  it('envoie un texte nettoyé et les médias dans l’ordre', async () => {
    const media = [{ kind: 'image' as const, path: 'moi/post/0.jpg', width: 1, height: 1 }];
    await createPost('post', '  Salut  ', media);
    expect(rpcArgs).toEqual({ p_id: 'post', p_body: 'Salut', p_media: media });
  });
});

describe('discardUploads', () => {
  it('efface les fichiers, et ne fait rien sans fichier', async () => {
    await discardUploads([]);
    expect(calls).toEqual([]);
    await discardUploads(['moi/post/0.jpg', 'moi/post/1.jpg']);
    expect(calls).toEqual(['remove posts moi/post/0.jpg,moi/post/1.jpg']);
  });
});

describe('fetchPostsBy', () => {
  it('rend les publications récentes d’abord, médias remis dans l’ordre', async () => {
    rows = [
      {
        id: 'p1',
        author_id: 'moi',
        body: 'Bonjour',
        created_at: '2026-12-16T10:00:00Z',
        post_media: [
          {
            id: 'm2',
            kind: 'image',
            storage_path: 'b',
            position: 1,
            width: 1,
            height: 2,
            duration_seconds: null,
          },
          {
            id: 'm1',
            kind: 'image',
            storage_path: 'a',
            position: 0,
            width: 3,
            height: 4,
            duration_seconds: null,
          },
        ],
      },
    ];
    const posts = await fetchPostsBy('moi');
    expect(calls).toEqual(['posts author_id=moi', 'ordre created_at décroissant']);
    expect(posts[0]?.media.map((item) => item.path)).toEqual(['a', 'b']);
    expect(posts[0]).toMatchObject({ id: 'p1', authorId: 'moi', body: 'Bonjour' });
  });
});

describe('signedMediaUrls', () => {
  it('ne demande rien sans média', async () => {
    expect(await signedMediaUrls([])).toEqual({});
    expect(calls).toEqual([]);
  });

  it('associe chaque chemin à son adresse temporaire et ignore les échecs', async () => {
    signed = [
      { path: 'a', signedUrl: 'https://x/a' },
      { path: null, signedUrl: '' },
    ];
    expect(await signedMediaUrls(['a', 'b'])).toEqual({ a: 'https://x/a' });
    expect(calls).toEqual(['sign posts a,b 3600s']);
  });
});

describe('affichage', () => {
  it('écrit la date en français', () => {
    expect(formatPostDate('2026-12-16T15:00:00Z')).toBe('16 décembre 2026');
    expect(formatPostDate('pas une date')).toBe('');
  });

  it('garde les proportions d’un média entre paysage et portrait', () => {
    expect(mediaAspectRatio({ width: 1200, height: 1200 })).toBe(1);
    expect(mediaAspectRatio({ width: 3000, height: 1000 })).toBe(1.91);
    expect(mediaAspectRatio({ width: 1000, height: 3000 })).toBe(0.8);
    expect(mediaAspectRatio({ width: null, height: null })).toBe(1);
  });
});
