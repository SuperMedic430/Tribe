import { EnvError, isSecretKey, parseEnv } from '../env';

const jwt = (payload: object) =>
  `eyJhbGciOiJIUzI1NiJ9.${Buffer.from(JSON.stringify(payload)).toString('base64url')}.signature`;

describe('parseEnv', () => {
  const valid = {
    EXPO_PUBLIC_SUPABASE_URL: 'https://exemple.supabase.co',
    EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_abc',
  };

  it('accepte une URL https et une clé publishable', () => {
    expect(parseEnv(valid)).toEqual({
      supabaseUrl: 'https://exemple.supabase.co',
      supabasePublishableKey: 'sb_publishable_abc',
    });
  });

  it('accepte une ancienne clé « anon »', () => {
    const key = jwt({ role: 'anon' });
    expect(parseEnv({ ...valid, EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: key }).supabasePublishableKey).toBe(
      key,
    );
  });

  it('refuse une configuration incomplète', () => {
    expect(() => parseEnv({})).toThrow(EnvError);
    expect(() => parseEnv({ ...valid, EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: '  ' })).toThrow(EnvError);
  });

  it('refuse une URL sans https, sauf en local', () => {
    expect(() => parseEnv({ ...valid, EXPO_PUBLIC_SUPABASE_URL: 'http://exemple.supabase.co' })).toThrow(
      EnvError,
    );
    expect(() => parseEnv({ ...valid, EXPO_PUBLIC_SUPABASE_URL: 'pas une url' })).toThrow(EnvError);
    expect(parseEnv({ ...valid, EXPO_PUBLIC_SUPABASE_URL: 'http://127.0.0.1:54321' }).supabaseUrl).toBe(
      'http://127.0.0.1:54321',
    );
  });

  it('refuse une clé secrète', () => {
    expect(() => parseEnv({ ...valid, EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_secret_abc' })).toThrow(
      /SECRÈTE/,
    );
    expect(() =>
      parseEnv({ ...valid, EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: jwt({ role: 'service_role' }) }),
    ).toThrow(/SECRÈTE/);
  });
});

describe('isSecretKey', () => {
  it('reconnaît les clés secrètes et seulement elles', () => {
    expect(isSecretKey('sb_secret_x')).toBe(true);
    expect(isSecretKey(jwt({ role: 'service_role' }))).toBe(true);
    expect(isSecretKey('sb_publishable_x')).toBe(false);
    expect(isSecretKey(jwt({ role: 'anon' }))).toBe(false);
    expect(isSecretKey('a.b.c')).toBe(false);
  });
});
