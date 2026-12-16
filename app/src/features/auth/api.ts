import { getSupabase } from '@/lib/supabase';

// Connexion sans mot de passe : un code à usage unique envoyé par courriel.
// La même étape sert à créer un compte et à se reconnecter.

export async function sendEmailCode(email: string): Promise<void> {
  const { error } = await getSupabase().auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
  if (error) throw error;
}

export async function verifyEmailCode(email: string, code: string): Promise<void> {
  const { error } = await getSupabase().auth.verifyOtp({ email, token: code, type: 'email' });
  if (error) throw error;
}

/** Connexion du compte de démonstration (voir demo.ts) : le seul compte qui a un mot de passe. */
export async function signInDemo(email: string, password: string): Promise<void> {
  const { error } = await getSupabase().auth.signInWithPassword({ email, password });
  if (error) throw error;
}

/** Déconnecte ce téléphone seulement. */
export async function signOut(): Promise<void> {
  const { error } = await getSupabase().auth.signOut({ scope: 'local' });
  if (error) throw error;
}
