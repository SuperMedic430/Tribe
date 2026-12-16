import type { Post } from '../api';
import { boardColumns, boardTile } from '../board';

const author = { id: 'a', username: 'marie', displayName: 'Marie', avatarPath: null };
function post(id: string, body: string, media: Post['media'] = []): Post {
  return { id, author, body, createdAt: '2026-12-16T00:00:00Z', media, likedByMe: false, hasComments: false };
}
function image(width: number | null, height: number | null): Post['media'][number] {
  return { id: 'm', kind: 'image', path: 'p', width, height, durationSeconds: null };
}

describe('boardTile', () => {
  it('garde la forme de la photo, entre deux limites', () => {
    expect(boardTile(post('1', '', [image(1600, 1200)]), 200)).toMatchObject({ kind: 'photo', height: 150 });
    expect(boardTile(post('2', '', [image(1000, 4000)]), 200)).toMatchObject({ kind: 'photo', height: 356 });
    expect(boardTile(post('5', '', [image(1536, 2048)]), 200)).toMatchObject({ kind: 'photo', height: 267 });
    expect(boardTile(post('3', '', [image(4000, 1000)]), 200)).toMatchObject({ kind: 'photo', height: 105 });
    expect(boardTile(post('4', '', [image(null, null)]), 200)).toMatchObject({ kind: 'photo', height: 250 });
  });

  it('donne à la vidéo sa propre orientation', () => {
    const video = { ...image(1080, 1920), kind: 'video' as const };
    expect(boardTile(post('1', 'Léo', [video]), 300)).toMatchObject({ kind: 'video', height: 533 });
    const wide = { ...image(1280, 720), kind: 'video' as const };
    expect(boardTile(post('2', 'Léo', [wide]), 320)).toMatchObject({ kind: 'video', height: 180 });
    const unknown = { ...image(null, null), kind: 'video' as const };
    expect(boardTile(post('3', 'Léo', [unknown]), 300)).toMatchObject({ kind: 'video', height: 400 });
  });

  it('écrit gros les quelques mots, et commence la lecture des longs textes', () => {
    expect(boardTile(post('1', 'Souper chez nous samedi.'), 200).kind).toBe('quote');
    expect(boardTile(post('2', 'x'.repeat(200)), 200).kind).toBe('page');
  });

  it('donne toujours le même papier à la même publication', () => {
    const one = boardTile(post('abc', 'Allo'), 200);
    const two = boardTile(post('abc', 'Allo'), 200);
    expect(one).toEqual(two);
  });
});

describe('boardColumns', () => {
  it('pose chaque publication dans la colonne la plus courte', () => {
    const tall = post('1', '', [image(1000, 1500)]);
    const small = post('2', '', [image(1500, 1000)]);
    const next = post('3', '', [image(1500, 1000)]);
    const [left, right] = boardColumns([tall, small, next], 200, 2, 8);
    expect(left?.map((tile) => tile.post.id)).toEqual(['1']);
    expect(right?.map((tile) => tile.post.id)).toEqual(['2', '3']);
  });

  it('ne perd aucune publication', () => {
    const posts = Array.from({ length: 9 }, (_, index) => post(String(index), 'mot '.repeat(index * 8)));
    const columns = boardColumns(posts, 180);
    expect(columns.flat()).toHaveLength(9);
  });
});
