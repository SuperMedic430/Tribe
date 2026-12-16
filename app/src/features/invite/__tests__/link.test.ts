import {
  inviteBase,
  inviteLink,
  parseInviteLink,
  rememberInvite,
  takePendingInvite,
  usernameFromParam,
} from '../link';

describe('inviteBase', () => {
  it('ouvre l’app directement tant qu’aucun site n’est configuré', () => {
    expect(inviteBase(undefined)).toBe('tribe://');
    expect(inviteBase('  ')).toBe('tribe://');
  });

  it('accepte seulement une adresse https', () => {
    expect(inviteBase('https://tribu.example/chemin')).toBe('https://tribu.example/');
    expect(inviteBase('http://tribu.example')).toBe('tribe://');
    expect(inviteBase('javascript:alert(1)')).toBe('tribe://');
    expect(inviteBase('pas une adresse')).toBe('tribe://');
  });
});

describe('inviteLink et parseInviteLink', () => {
  it('fabrique un lien que l’app sait relire', () => {
    expect(inviteLink('marie.t', 'tribe://')).toBe('tribe://u/marie.t');
    expect(parseInviteLink('tribe://u/marie.t')).toBe('marie.t');
    expect(parseInviteLink(inviteLink('max_99', 'https://tribu.example/'))).toBe('max_99');
  });

  it('tolère les variantes d’écriture', () => {
    expect(parseInviteLink('tribe:///u/Marie.T')).toBe('marie.t');
    expect(parseInviteLink('https://tribu.example/u/marie.t/?source=qr')).toBe('marie.t');
    expect(parseInviteLink('  tribe://u/%40marie.t ')).toBe('marie.t');
  });

  it('refuse tout ce qui n’est pas un lien d’invitation', () => {
    for (const link of [
      null,
      '',
      'tribe://publication/123',
      'http://tribu.example/u/marie.t',
      'tribe://u/',
      'tribe://u/ab',
      'tribe://u/marie/t',
      'tribe://u/marie%20t',
      'tribe://u/%E0%A4%A',
      "tribe://u/x';drop table profiles",
    ]) {
      expect(parseInviteLink(link)).toBeNull();
    }
  });
});

describe('usernameFromParam', () => {
  it('ne laisse passer qu’un nom d’utilisateur valide', () => {
    expect(usernameFromParam('@Marie.T')).toBe('marie.t');
    expect(usernameFromParam('a')).toBeNull();
    expect(usernameFromParam(['marie'])).toBeNull();
    expect(usernameFromParam(undefined)).toBeNull();
    expect(usernameFromParam('marie,id.eq.1')).toBeNull();
  });
});

describe('invitation en attente', () => {
  it('se lit une seule fois', () => {
    rememberInvite('marie.t');
    expect(takePendingInvite()).toBe('marie.t');
    expect(takePendingInvite()).toBeNull();
  });
});
