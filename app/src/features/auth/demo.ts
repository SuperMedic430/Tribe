import { validateEmail } from '@/features/auth/validation';

// Compte de démonstration pour les équipes de révision d'Apple et de Google.
//
// Elles ne peuvent pas recevoir notre code par courriel. Pour UNE adresse précise, donnée par
// EXPO_PUBLIC_DEMO_EMAIL, l'app demande donc un mot de passe au lieu d'envoyer un code.
// Le compte et son mot de passe sont créés à la main dans Supabase ; aucun autre compte n'a de
// mot de passe, et le mot de passe n'est jamais dans l'app. Sans la variable, rien ne change.

/** L'adresse du compte de démonstration, ou null si la fonction est éteinte. */
export function demoEmail(source: string | undefined = process.env.EXPO_PUBLIC_DEMO_EMAIL): string | null {
  const checked = validateEmail(source ?? '');
  return checked.ok ? checked.value : null;
}

/** Vrai si ce courriel (déjà nettoyé par validateEmail) est celui du compte de démonstration. */
export function isDemoEmail(email: string, source?: string): boolean {
  const demo = source === undefined ? demoEmail() : demoEmail(source);
  return demo !== null && email === demo;
}
