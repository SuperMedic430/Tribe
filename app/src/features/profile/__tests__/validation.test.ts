import { normalizeUsername, validateBio, validateDisplayName, validateUsername } from '../validation';

describe('validateUsername', () => {
  it('met en minuscules et retire le @', () => {
    expect(normalizeUsername('  @Camille.Roy ')).toBe('camille.roy');
    expect(validateUsername('@Camille_99')).toEqual({ ok: true, value: 'camille_99' });
  });
  it.each(['ab', 'a'.repeat(31), 'camille roy', 'camïlle', 'camille-roy', 'user_abc', ''])(
    'refuse « %s »',
    (input) => {
      expect(validateUsername(input).ok).toBe(false);
    },
  );
});

describe('validateDisplayName', () => {
  it('retire les espaces en trop', () => {
    expect(validateDisplayName('  Camille   Roy ')).toEqual({ ok: true, value: 'Camille Roy' });
  });
  it('refuse un nom vide ou trop long', () => {
    expect(validateDisplayName('   ').ok).toBe(false);
    expect(validateDisplayName('a'.repeat(61)).ok).toBe(false);
    expect(validateDisplayName('é'.repeat(60)).ok).toBe(true);
  });
});

describe('validateBio', () => {
  it('accepte jusqu’à 160 caractères, emojis compris', () => {
    expect(validateBio('🔥'.repeat(160)).ok).toBe(true);
    expect(validateBio('a'.repeat(161)).ok).toBe(false);
    expect(validateBio('')).toEqual({ ok: true, value: '' });
  });
});
