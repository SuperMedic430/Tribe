import {
  addComment,
  createPost,
  deleteComment,
  deletePost,
  discardUploads,
  commentLikes,
  fetchComments,
  fetchPost,
  fetchPosts,
  likersFrom,
  reportContent,
  setLike,
  signedMediaUrls,
  updatePostBody,
  uploadMedia,
} from '../api';
import { formatPostDate, mediaAspectRatio } from '../display';
import type { DraftMedia } from '../rules';

const calls: string[] = [];
let rpcArgs: unknown = null;
let rows: unknown[] = [];
let rpcResult: unknown = null;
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
    return { data: rpcResult, error: null };
  },
  from: (table: string) => {
    const result = { data: rows, error: null };
    const chain = {
      select: () => chain,
      insert: (values: unknown) => {
        calls.push(`${table} insert ${JSON.stringify(values)}`);
        return Promise.resolve(result);
      },
      upsert: (values: unknown, options: { ignoreDuplicates: boolean }) => {
        calls.push(
          `${table} upsert ${JSON.stringify(values)} ignoreDuplicates=${String(options.ignoreDuplicates)}`,
        );
        return Promise.resolve(result);
      },
      delete: () => {
        calls.push(`${table} delete`);
        return chain;
      },
      update: (values: unknown) => {
        calls.push(`${table} update ${JSON.stringify(values)}`);
        return chain;
      },
      eq: (column: string, value: string) => {
        calls.push(`${table} ${column}=${value}`);
        return chain;
      },
      order: (column: string, options: { ascending: boolean }) => {
        calls.push(`ordre ${column} ${options.ascending ? 'croissant' : 'décroissant'}`);
        return chain;
      },
      limit: async () => result,
      then: (resolve: (value: typeof result) => unknown) => Promise.resolve(result).then(resolve),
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
  rpcResult = null;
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

describe('reportContent', () => {
  it('signale par la fonction de la base, sans envoyer autre chose que la cible', async () => {
    await reportContent('comment', 'c1');
    expect(calls).toEqual(['rpc report_content']);
    expect(rpcArgs).toEqual({ p_target_type: 'comment', p_target_id: 'c1' });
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

const row = (id: string, extra: Record<string, unknown> = {}) => ({
  id,
  author_id: 'a',
  body: 'Bonjour',
  created_at: `2026-12-16T10:00:${id}Z`,
  author_username: 'alice',
  author_display_name: 'Alice',
  author_avatar_path: null,
  liked_by_me: false,
  has_comments: false,
  comment_count: 0,
  media: [],
  ...extra,
});

describe('fetchPosts', () => {
  it('demande le fil de la tribu par défaut et traduit chaque ligne', async () => {
    rpcResult = [
      row('01', {
        liked_by_me: true,
        has_comments: true,
        comment_count: 3,
        media: [
          { id: 'm1', kind: 'image', path: 'a/p/0.jpg', width: 3, height: 4, duration: null },
          { id: 'm2', kind: 'inconnu', path: 'x' },
          'pas un média',
        ],
      }),
    ];
    const page = await fetchPosts();
    expect(rpcArgs).toEqual({ p_limit: 20 });
    expect(page.posts).toEqual([
      {
        id: '01',
        author: { id: 'a', username: 'alice', displayName: 'Alice', avatarPath: null },
        body: 'Bonjour',
        createdAt: '2026-12-16T10:00:01Z',
        media: [{ id: 'm1', kind: 'image', path: 'a/p/0.jpg', width: 3, height: 4, durationSeconds: null }],
        likedByMe: true,
        commentCount: 3,
      },
    ]);
    // Une page incomplète : il n'y a pas de suite.
    expect(page.next).toBeNull();
  });

  it('donne de quoi demander la page suivante quand la page est pleine', async () => {
    rpcResult = Array.from({ length: 20 }, (_, index) => row(String(index + 10)));
    const page = await fetchPosts({ authorId: 'a' });
    expect(rpcArgs).toEqual({ p_author: 'a', p_limit: 20 });
    expect(page.next).toEqual({ before: '2026-12-16T10:00:29Z', beforeId: '29' });

    await fetchPosts({ cursor: page.next });
    expect(rpcArgs).toEqual({ p_before: '2026-12-16T10:00:29Z', p_before_id: '29', p_limit: 20 });
  });

  it('rend `null` pour une publication introuvable ou invisible', async () => {
    rpcResult = [];
    expect(await fetchPost('p9')).toBeNull();
    expect(rpcArgs).toEqual({ p_post: 'p9', p_limit: 20 });
  });
});

describe('J’aime', () => {
  it('ajoute mon J’aime sans erreur s’il existe déjà, et le retire', async () => {
    await setLike('p1', 'moi', true);
    await setLike('p1', 'moi', false);
    expect(calls).toEqual([
      'likes upsert {"post_id":"p1","user_id":"moi"} ignoreDuplicates=true',
      'likes delete',
      'likes post_id=p1',
      'likes user_id=moi',
    ]);
  });
});

describe('commentaires', () => {
  it('envoie un commentaire nettoyé, sous mon nom', async () => {
    await addComment('p1', 'moi', '  Beau !  ');
    expect(calls).toEqual(['comments insert {"post_id":"p1","author_id":"moi","body":"Beau !"}']);
  });

  it('supprime un commentaire par son identifiant', async () => {
    await deleteComment('c1');
    expect(calls).toEqual(['comments delete', 'comments id=c1']);
  });

  it('cache un commentaire dont l’auteur n’est plus visible', async () => {
    rows = [
      {
        id: 'c1',
        body: 'Salut',
        created_at: '2026-12-16T10:00:00Z',
        author_id: 'b',
        profiles: { username: 'bob', display_name: 'Bob', avatar_path: null },
        comment_likes: [{ user_id: 'moi', created_at: '2026-12-16T10:05:00Z', profiles: null }],
      },
      { id: 'c2', body: 'Fantôme', created_at: '2026-12-16T10:01:00Z', author_id: 'x', profiles: null },
    ];
    const comments = await fetchComments('p1', 'moi');
    expect(comments).toEqual([
      {
        id: 'c1',
        body: 'Salut',
        createdAt: '2026-12-16T10:00:00Z',
        author: { id: 'b', username: 'bob', displayName: 'Bob', avatarPath: null },
        likedByMe: true,
        likedBy: [],
      },
    ]);
    expect(calls).toEqual(['comments post_id=p1', 'ordre created_at croissant']);
  });
});

describe('deletePost', () => {
  it('supprime la publication, puis ses fichiers', async () => {
    await deletePost({
      id: 'p1',
      media: [{ id: 'm', kind: 'image', path: 'moi/p1/0.jpg', width: 1, height: 1, durationSeconds: null }],
    });
    expect(calls).toEqual(['posts delete', 'posts id=p1', 'remove posts moi/p1/0.jpg']);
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
    expect(mediaAspectRatio({ width: 1000, height: 3000 })).toBe(9 / 16);
    // Une photo d'iPhone tenue debout (3:4) et une vidéo verticale (9:16) gardent leur forme.
    expect(mediaAspectRatio({ width: 1536, height: 2048 })).toBe(0.75);
    expect(mediaAspectRatio({ width: 720, height: 1280 })).toBe(9 / 16);
    expect(mediaAspectRatio({ width: 1280, height: 720 })).toBeCloseTo(16 / 9);
    expect(mediaAspectRatio({ width: null, height: null }, 3 / 4)).toBe(3 / 4);
    expect(mediaAspectRatio({ width: null, height: null })).toBe(1);
  });
});

describe('updatePostBody', () => {
  it('enregistre la légende nettoyée de ma publication', async () => {
    rows = [{ id: 'p1' }];
    expect(await updatePostBody('p1', '  Au chalet  ')).toBe('Au chalet');
    expect(calls).toEqual(['posts update {"body":"Au chalet"}', 'posts id=p1']);
  });

  it('refuse quand la publication n’est plus là ou n’est pas à moi', async () => {
    rows = [];
    await expect(updatePostBody('p1', 'Salut')).rejects.toThrow('post_invalid');
  });
});

describe('commentLikes', () => {
  it('rend mon J’aime et les noms des autres, du plus récent au plus ancien, sans compteur', () => {
    expect(
      commentLikes(
        [
          {
            user_id: 'a',
            created_at: '2026-12-19T10:00:00Z',
            profiles: { username: 'alice', display_name: 'Alice' },
          },
          {
            user_id: 'moi',
            created_at: '2026-12-19T10:01:00Z',
            profiles: { username: 'moi', display_name: 'Moi' },
          },
          {
            user_id: 'b',
            created_at: '2026-12-19T10:02:00Z',
            profiles: { username: 'bob', display_name: '' },
          },
        ],
        'moi',
      ),
    ).toEqual({ likedByMe: true, likedBy: ['bob', 'Alice'] });
    expect(commentLikes([], 'moi')).toEqual({ likedByMe: false, likedBy: [] });
  });
});

describe('likersFrom', () => {
  const profile = (name: string) => ({ username: name, display_name: name.toUpperCase(), avatar_path: null });

  it('garde les personnes visibles, sans moi, dans l’ordre reçu', () => {
    const rows = [
      { user_id: 'b', profiles: profile('bea') },
      { user_id: 'me', profiles: profile('moi') },
      { user_id: 'x', profiles: null },
      { user_id: 'a', profiles: profile('ali') },
    ];
    expect(likersFrom(rows, 'me').map((liker) => liker.id)).toEqual(['b', 'a']);
    expect(likersFrom(rows, 'me')[0]).toEqual({
      id: 'b',
      username: 'bea',
      displayName: 'BEA',
      avatarPath: null,
    });
  });
});
