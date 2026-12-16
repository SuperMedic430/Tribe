import type { Validation } from '@/features/auth/validation';
import { fr } from '@/i18n/fr';

// Les mêmes règles que la base (voir supabase/migrations). La base reste l'arbitre :
// ces fonctions servent à prévenir la personne avant l'envoi.

export const USERNAME_PATTERN = /^[a-z0-9_.]{3,30}$/;
export const DISPLAY_NAME_MAX = 60;
export const BIO_MAX = 160;

/** Ce que la personne tape devient un nom possible : minuscules, sans espaces ni @. */
export function normalizeUsername(input: string): string {
  return input.trim().replace(/^@+/, '').toLowerCase();
}

export function validateUsername(input: string): Validation<string> {
  const value = normalizeUsername(input);
  if (!USERNAME_PATTERN.test(value)) return { ok: false, message: fr.validation.usernameInvalid };
  // « user_ » est le préfixe des noms provisoires.
  if (value.startsWith('user_')) return { ok: false, message: fr.validation.usernameReserved };
  return { ok: true, value };
}

export function validateDisplayName(input: string): Validation<string> {
  const value = input.trim().replace(/\s+/g, ' ');
  if (value.length === 0) return { ok: false, message: fr.validation.displayNameRequired };
  if (Array.from(value).length > DISPLAY_NAME_MAX)
    return { ok: false, message: fr.validation.displayNameTooLong };
  return { ok: true, value };
}

export function validateBio(input: string): Validation<string> {
  const value = input.trim();
  if (Array.from(value).length > BIO_MAX) return { ok: false, message: fr.validation.bioTooLong };
  return { ok: true, value };
}
