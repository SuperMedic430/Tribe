import { formatAgo, formatShortAgo } from '../display';

const now = new Date('2026-12-19T21:00:00-05:00');
const ago = (ms: number) => new Date(now.getTime() - ms).toISOString();
const MIN = 60_000;

describe('formatShortAgo', () => {
  it('donne une date courte, comme sur Instagram', () => {
    expect(formatShortAgo(ago(20_000), now)).toBe('à l’instant');
    expect(formatShortAgo(ago(20 * MIN), now)).toBe('20 min');
    expect(formatShortAgo(ago(3 * 60 * MIN), now)).toBe('3 h');
    expect(formatShortAgo(ago(4 * 24 * 60 * MIN), now)).toBe('4 j');
  });

  it('passé une semaine, montre la date, avec l’année si elle a changé', () => {
    expect(formatShortAgo('2026-12-02T12:00:00-05:00', now)).toMatch(/^2 déc/);
    expect(formatShortAgo('2025-11-02T12:00:00-05:00', now)).toMatch(/2025/);
  });

  it('ignore une date illisible', () => {
    expect(formatShortAgo('pas une date', now)).toBe('');
  });
});

describe('formatAgo', () => {
  it('fait une phrase pour la semaine en cours seulement', () => {
    expect(formatAgo(ago(20 * MIN), now)).toBe('il y a 20 min');
    expect(formatAgo(ago(10_000), now)).toBe('à l’instant');
    expect(formatAgo('2026-12-02T12:00:00-05:00', now)).toMatch(/^2 déc/);
  });
});
