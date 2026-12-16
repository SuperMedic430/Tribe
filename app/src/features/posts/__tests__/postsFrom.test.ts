import { postsFrom } from '../postsFrom';

const posts = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];

describe('postsFrom', () => {
  it('commence à la publication touchée', () => {
    expect(postsFrom(posts, 'b')).toEqual([{ id: 'b' }, { id: 'c' }]);
  });

  it('montre tout sans point de départ, ou si la publication a disparu', () => {
    expect(postsFrom(posts, undefined)).toEqual(posts);
    expect(postsFrom(posts, 'z')).toEqual(posts);
  });
});
