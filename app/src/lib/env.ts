// Lecture et validation de la configuration de l'app.
//
// Les variables EXPO_PUBLIC_… sont incluses dans l'app publiée : tout le monde peut les lire.
// On n'y met donc que l'URL du projet et la clé « publishable ». Ce module refuse de démarrer
// si une clé secrète s'y retrouve par erreur.

export type Env = {
  supabaseUrl: string;
  supabasePublishableKey: string;
};

export class EnvError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'EnvError';
  }
}

function decodeBase64Url(value: string): string | null {
  try {
    const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
    return globalThis.atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '='));
  } catch {
    return null;
  }
}

/** Vrai si la clé donne des droits d'administrateur (elle contourne toutes les règles de la base). */
export function isSecretKey(key: string): boolean {
  if (key.startsWith('sb_secret_')) return true;
  const parts = key.split('.');
  if (parts.length !== 3 || !parts[1]) return false;
  const payload = decodeBase64Url(parts[1]);
  if (!payload) return false;
  try {
    const role: unknown = (JSON.parse(payload) as { role?: unknown }).role;
    return role === 'service_role' || role === 'supabase_admin';
  } catch {
    return false;
  }
}

export function parseEnv(source: Record<string, string | undefined>): Env {
  const supabaseUrl = source.EXPO_PUBLIC_SUPABASE_URL?.trim();
  const supabasePublishableKey = source.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  if (!supabaseUrl || !supabasePublishableKey) {
    throw new EnvError(
      'Il manque EXPO_PUBLIC_SUPABASE_URL ou EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Copie app/.env.example en app/.env et remplis-le.',
    );
  }

  let url: URL;
  try {
    url = new URL(supabaseUrl);
  } catch {
    throw new EnvError('EXPO_PUBLIC_SUPABASE_URL n’est pas une adresse valide.');
  }
  const isLocal = url.hostname === 'localhost' || url.hostname === '127.0.0.1' || url.hostname === '10.0.2.2';
  if (url.protocol !== 'https:' && !isLocal) {
    throw new EnvError('EXPO_PUBLIC_SUPABASE_URL doit commencer par https://.');
  }

  if (isSecretKey(supabasePublishableKey)) {
    throw new EnvError(
      'EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY contient une clé SECRÈTE. Elle contourne toute la sécurité : retire-la, régénère-la dans Supabase et mets la clé « publishable ».',
    );
  }

  return { supabaseUrl: url.origin, supabasePublishableKey };
}

/** Configuration lue une seule fois. Expo remplace process.env.EXPO_PUBLIC_… à la compilation. */
export function readEnv(): Env {
  return parseEnv({
    EXPO_PUBLIC_SUPABASE_URL: process.env.EXPO_PUBLIC_SUPABASE_URL,
    EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  });
}
