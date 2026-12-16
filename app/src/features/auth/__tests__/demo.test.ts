import { demoEmail, isDemoEmail } from '@/features/auth/demo';

describe('compte de démonstration', () => {
  it('est éteint sans variable', () => {
    expect(demoEmail(undefined)).toBeNull();
    expect(demoEmail('')).toBeNull();
    expect(isDemoEmail('demo@exemple.com', '')).toBe(false);
  });

  it('ignore une valeur qui n’est pas un courriel', () => {
    expect(demoEmail('pas un courriel')).toBeNull();
    expect(isDemoEmail('pas un courriel', 'pas un courriel')).toBe(false);
  });

  it('reconnaît seulement l’adresse exacte, sans tenir compte de la casse de la variable', () => {
    expect(demoEmail(' Demo@Exemple.com ')).toBe('demo@exemple.com');
    expect(isDemoEmail('demo@exemple.com', 'Demo@Exemple.com')).toBe(true);
    expect(isDemoEmail('demo2@exemple.com', 'demo@exemple.com')).toBe(false);
    expect(isDemoEmail('xdemo@exemple.com', 'demo@exemple.com')).toBe(false);
  });
});
