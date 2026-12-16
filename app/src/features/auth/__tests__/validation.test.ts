import { cleanCode, validateCode, validateEmail } from '../validation';

describe('validateEmail', () => {
  it('nettoie et accepte un courriel valide', () => {
    expect(validateEmail('  Camille@Exemple.COM ')).toEqual({ ok: true, value: 'camille@exemple.com' });
  });
  it.each([
    '',
    'camille',
    'camille@',
    '@exemple.com',
    'a b@exemple.com',
    'camille@exemple',
    `${'a'.repeat(250)}@ex.com`,
  ])('refuse « %s »', (input) => {
    expect(validateEmail(input).ok).toBe(false);
  });
});

describe('code à usage unique', () => {
  it('ne garde que 6 chiffres', () => {
    expect(cleanCode(' 12 34-56 78')).toBe('123456');
  });
  it('accepte 6 chiffres, refuse le reste', () => {
    expect(validateCode('123 456')).toEqual({ ok: true, value: '123456' });
    expect(validateCode('12345').ok).toBe(false);
    expect(validateCode('abcdef').ok).toBe(false);
  });
});
