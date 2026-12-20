import { countKinds, matchesFilter, postKind } from '../kinds';

const post = (kinds: ('image' | 'video')[]) => ({
  media: kinds.map((kind, position) => ({ kind, position })),
});

describe('types de publication', () => {
  it('reconnaît une photo, une vidéo et un texte par le premier média', () => {
    expect(postKind(post(['image', 'video']) as never)).toBe('photo');
    expect(postKind(post(['video']) as never)).toBe('video');
    expect(postKind(post([]) as never)).toBe('text');
  });

  it('compte chaque type et le total', () => {
    expect(countKinds([post(['image']), post(['image', 'image']), post(['video']), post([])])).toEqual({
      all: 4,
      photo: 2,
      video: 1,
      text: 1,
    });
  });

  it('le filtre « tout » laisse tout passer', () => {
    expect(matchesFilter(post(['video']) as never, 'all')).toBe(true);
    expect(matchesFilter(post(['video']) as never, 'photo')).toBe(false);
  });
});
