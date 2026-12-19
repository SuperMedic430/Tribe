import { caughtUpIndex, latest } from '../caught-up';

jest.mock('expo-secure-store', () => ({}));

const posts = [
  { createdAt: '2026-12-18T22:00:00.000000+00:00' },
  { createdAt: '2026-12-18T20:00:00.000000+00:00' },
  { createdAt: '2026-12-17T09:00:00.000000+00:00' },
  { createdAt: '2026-12-16T09:00:00.000000+00:00' },
];

describe('caughtUpIndex', () => {
  it('place la ligne devant la première publication déjà vue', () => {
    expect(caughtUpIndex(posts, '2026-12-17T09:00:00.000000+00:00')).toBe(2);
    expect(caughtUpIndex(posts, '2026-12-18T21:00:00Z')).toBe(1);
  });

  it('ne montre pas de ligne quand il n’y a rien de nouveau', () => {
    expect(caughtUpIndex(posts, '2026-12-18T22:00:00.000000+00:00')).toBe(-1);
    expect(caughtUpIndex(posts, '2026-12-19T08:00:00Z')).toBe(-1);
  });

  it('ne montre pas de ligne sans repère, ou tant que la limite n’est pas chargée', () => {
    expect(caughtUpIndex(posts, null)).toBe(-1);
    expect(caughtUpIndex(posts, 'pas une date')).toBe(-1);
    expect(caughtUpIndex(posts, '2026-12-01T00:00:00Z')).toBe(-1);
    expect(caughtUpIndex([], '2026-12-17T09:00:00Z')).toBe(-1);
  });
});

describe('latest', () => {
  it('garde la date la plus récente', () => {
    expect(latest('2026-12-17T09:00:00Z', '2026-12-18T09:00:00Z')).toBe('2026-12-18T09:00:00Z');
    expect(latest('2026-12-18T09:00:00Z', '2026-12-17T09:00:00Z')).toBe('2026-12-18T09:00:00Z');
    expect(latest(null, '2026-12-17T09:00:00Z')).toBe('2026-12-17T09:00:00Z');
    expect(latest('2026-12-17T09:00:00Z', null)).toBe('2026-12-17T09:00:00Z');
  });
});
