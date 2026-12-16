import { QUIET_LIST_MAX, quietMemberIds } from '../health';

const now = new Date('2026-12-16T12:00:00Z');
const daysAgo = (days: number) => new Date(now.getTime() - days * 86_400_000).toISOString();

describe('quietMemberIds', () => {
  it('garde les membres sans aucun échange, liés depuis plus de 90 jours', () => {
    const ids = quietMemberIds(
      [
        { memberId: 'silencieux', interactions: 0, linkedSince: daysAgo(200) },
        { memberId: 'actif', interactions: 3, linkedSince: daysAgo(200) },
        { memberId: 'nouveau', interactions: 0, linkedSince: daysAgo(20) },
        { memberId: 'limite', interactions: 0, linkedSince: daysAgo(90) },
      ],
      now,
    );
    expect(ids).toEqual(['silencieux', 'limite']);
  });

  it('commence par les liens les plus anciens et s’arrête à dix', () => {
    const many = Array.from({ length: 15 }, (_, index) => ({
      memberId: `m${index}`,
      interactions: 0,
      linkedSince: daysAgo(100 + index),
    }));
    const ids = quietMemberIds(many, now);
    expect(ids).toHaveLength(QUIET_LIST_MAX);
    expect(ids[0]).toBe('m14');
  });

  it('ne propose personne quand tout le monde échange', () => {
    expect(quietMemberIds([{ memberId: 'a', interactions: 1, linkedSince: daysAgo(400) }], now)).toEqual([]);
    expect(quietMemberIds([], now)).toEqual([]);
  });
});
