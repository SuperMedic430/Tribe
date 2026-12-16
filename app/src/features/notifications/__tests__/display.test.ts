import { fr } from '@/i18n/fr';

import { notificationTarget, notificationText } from '../display';

const actor = { id: 'u2', username: 'bob', displayName: 'Bob Tremblay', avatarPath: null };

describe('notificationText', () => {
  it('écrit une phrase par type, avec le nom affiché', () => {
    expect(notificationText({ kind: 'link_request', actor })).toBe(
      fr.notifications.text.link_request('Bob Tremblay'),
    );
    expect(notificationText({ kind: 'like', actor })).toContain('Bob Tremblay');
    expect(notificationText({ kind: 'comment', actor })).toContain('commenté');
    expect(notificationText({ kind: 'link_accepted', actor })).toContain('tribu');
  });

  it('retombe sur le nom d’utilisateur quand le nom affiché est vide', () => {
    expect(notificationText({ kind: 'like', actor: { ...actor, displayName: '' } })).toContain('bob');
  });
});

describe('notificationTarget', () => {
  it('une demande de lien mène à Ma tribu, où on y répond', () => {
    expect(notificationTarget({ kind: 'link_request', actor, postId: null })).toEqual({ screen: 'tribe' });
  });

  it('un lien accepté mène au profil de la personne', () => {
    expect(notificationTarget({ kind: 'link_accepted', actor, postId: null })).toEqual({
      screen: 'person',
      id: 'u2',
    });
  });

  it('un J’aime ou un commentaire mène à la publication', () => {
    expect(notificationTarget({ kind: 'like', actor, postId: 'p1' })).toEqual({ screen: 'post', id: 'p1' });
    expect(notificationTarget({ kind: 'comment', actor, postId: 'p1' })).toEqual({
      screen: 'post',
      id: 'p1',
    });
  });

  it('sans publication, on retombe sur la personne', () => {
    expect(notificationTarget({ kind: 'like', actor, postId: null })).toEqual({ screen: 'person', id: 'u2' });
  });
});
