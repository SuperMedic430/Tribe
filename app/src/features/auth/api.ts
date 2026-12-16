import { getSupabase } from '@/lib/supabase';

// Connexion sans mot de passe : un code à usage unique envoyé par courriel.
//
// Tribu est sur invitation : seuls les comptes déjà créés par l'équipe reçoivent un code.
// La vraie barrière est côté serveur (inscriptions désactivées dans Supabase Auth) ;
// l'app demande en plus de ne jamais créer de compte. Pour ouvrir les inscriptions un jour :
// réactiver le réglage dans Supabase ET mettre EXPO_PUBLIC_OPEN_SIGNUPS=true.
const OPEN_SIGNUPS = process.env.EXPO_PUBLIC_OPEN_SIGNUPS === 'true';

export async function sendEmailCode(email: string): Promise<void> {
  const { error } = await getSupabase().auth.signInWithOtp({
    email,
    options: { shouldCreateUser: OPEN_SIGNUPS },
  });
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
