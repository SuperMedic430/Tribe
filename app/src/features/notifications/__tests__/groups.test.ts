import type { AppNotification } from '../api';
import {
  actorNames,
  groupNotifications,
  groupSentence,
  latestComment,
  postNoun,
  sectionOf,
  shortAgo,
} from '../groups';

const now = new Date('2026-12-19T15:00:00');
const photo = { body: '', media: { kind: 'image' as const, path: 'u1/p1/a.jpg' } };

function person(id: string, name: string) {
  return { id, username: id, displayName: name, avatarPath: null };
}

let seq = 0;
function notif(partial: Partial<AppNotification>): AppNotification {
  seq += 1;
  return {
    id: `n${seq}`,
    kind: 'comment',
    createdAt: '2026-12-19T14:00:00',
    read: false,
    actor: person('julie', 'Julie'),
    postId: 'p1',
    post: photo,
    commentBody: null,
    ...partial,
  };
}

describe('groupNotifications', () => {
  it('fait une seule ligne de 20 commentaires sur une même publication', () => {
    const list = Array.from({ length: 20 }, (_, index) =>
      notif({ actor: person(`u${index % 12}`, `Ami ${index % 12}`), commentBody: `mot ${index}` }),
    );
    const groups = groupNotifications(list, now);
    expect(groups).toHaveLength(1);
    expect(groups[0]!.items).toHaveLength(20);
    expect(groups[0]!.actors).toHaveLength(12);
    expect(latestComment(groups[0]!)).toEqual({ name: 'Ami 0', body: 'mot 0' });
  });

  it('sépare les J’aime des commentaires, et une publication d’une autre', () => {
    const groups = groupNotifications(
      [
        notif({}),
        notif({ kind: 'like' }),
        notif({ postId: 'p2' }),
        notif({ kind: 'like', actor: person('marc', 'Marc') }),
      ],
      now,
    );
    expect(groups.map((group) => `${group.kind}:${group.items.length}`)).toEqual([
      'comment:1',
      'like:2',
      'comment:1',
    ]);
  });

  it('ne mêle pas les nouvelles et les déjà vues, ni deux sections', () => {
    const groups = groupNotifications(
      [
        notif({}),
        notif({ read: true }),
        notif({ read: true, createdAt: '2026-12-17T10:00:00' }),
      ],
      now,
    );
    expect(groups.map((group) => [group.fresh, group.section])).toEqual([
      [true, 'today'],
      [false, 'today'],
      [false, 'week'],
    ]);
  });

  it('ne regroupe jamais les liens acceptés', () => {
    const groups = groupNotifications(
      [notif({ kind: 'link_accepted', postId: null }), notif({ kind: 'link_accepted', postId: null })],
      now,
    );
    expect(groups).toHaveLength(2);
  });
});

describe('phrases', () => {
  it('nomme deux personnes, puis compte les autres', () => {
    expect(actorNames([person('a', 'Julie')])).toEqual({ names: ['Julie'], others: 0 });
    expect(actorNames([person('a', 'Julie'), person('b', 'Marc'), person('c', 'Luc')])).toEqual({
      names: ['Julie', 'Marc'],
      others: 1,
    });
  });

  it('écrit la phrase entière selon le nombre et le type de publication', () => {
    const many = groupNotifications(
      [
        notif({ actor: person('a', 'Julie') }),
        notif({ actor: person('b', 'Marc') }),
        notif({ actor: person('c', 'Luc') }),
        notif({ actor: person('d', 'Sophie') }),
      ],
      now,
    )[0]!;
    expect(groupSentence(many)).toBe('Julie, Marc et 2 autres ont commenté ta photo.');
    const one = groupNotifications([notif({ kind: 'like', post: { body: 'Souper', media: null } })], now)[0]!;
    expect(groupSentence(one)).toBe('Julie aime ton texte.');
  });

  it('reconnaît une vidéo, un texte, une publication disparue', () => {
    expect(postNoun({ body: '', media: { kind: 'video', path: 'x' } })).toBe('video');
    expect(postNoun({ body: 'Allo', media: null })).toBe('text');
    expect(postNoun(null)).toBe('post');
  });
});

describe('temps', () => {
  it('range par Aujourd’hui, Cette semaine, Plus tôt', () => {
    expect(sectionOf('2026-12-19T01:00:00', now)).toBe('today');
    expect(sectionOf('2026-12-14T23:00:00', now)).toBe('week');
    expect(sectionOf('2026-12-01T12:00:00', now)).toBe('earlier');
  });

  it('dit le temps en court', () => {
    expect(shortAgo('2026-12-19T14:59:40', now)).toBe('à l’instant');
    expect(shortAgo('2026-12-19T14:48:00', now)).toBe('12\u00a0min');
    expect(shortAgo('2026-12-19T12:00:00', now)).toBe('3\u00a0h');
    expect(shortAgo('2026-12-16T12:00:00', now)).toBe('mercredi');
  });
});
