import { actionsFor, canSearch, cleanSearch, spotsLeft } from '../relationship';

describe('actionsFor', () => {
  it('ne propose rien sur son propre profil', () => {
    expect(actionsFor('self')).toEqual([]);
  });

  it('propose d’inviter quelqu’un avec qui on n’a aucun lien', () => {
    expect(actionsFor('none')).toEqual(['request', 'block']);
  });

  it('propose d’annuler une demande envoyée, jamais d’en envoyer une deuxième', () => {
    expect(actionsFor('request_sent')).toEqual(['cancel', 'block']);
  });

  it('propose d’accepter ou de refuser une demande reçue', () => {
    expect(actionsFor('request_received')).toEqual(['accept', 'decline', 'block']);
  });

  it('propose de retirer un membre de la tribu', () => {
    expect(actionsFor('linked')).toEqual(['remove', 'block']);
  });

  it('ne propose que de débloquer une personne bloquée', () => {
    expect(actionsFor('blocked')).toEqual(['unblock']);
  });
});

describe('spotsLeft', () => {
  it('compte les places restantes', () => {
    expect(spotsLeft(0, 200)).toBe(200);
    expect(spotsLeft(199, 200)).toBe(1);
    expect(spotsLeft(200, 200)).toBe(0);
  });

  it('ne descend jamais sous zéro', () => {
    expect(spotsLeft(205, 200)).toBe(0);
  });
});

describe('recherche', () => {
  it('retire les espaces et le @ du début', () => {
    expect(cleanSearch('  @camille ')).toBe('camille');
    expect(cleanSearch('@@ camille')).toBe('camille');
  });

  it('attend au moins 2 caractères utiles', () => {
    expect(canSearch('')).toBe(false);
    expect(canSearch(' @c ')).toBe(false);
    expect(canSearch('@')).toBe(false);
    expect(canSearch('ca')).toBe(true);
    expect(canSearch('@ca')).toBe(true);
  });
});
