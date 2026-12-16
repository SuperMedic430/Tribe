import { fr } from '@/i18n/fr';

export const OTP_LENGTH = 6;

/** Résultat d'une validation : la valeur nettoyée, ou le message à afficher. */
export type Validation<T> = { ok: true; value: T } | { ok: false; message: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmail(input: string): Validation<string> {
  const value = input.trim().toLowerCase();
  if (value.length > 254 || !EMAIL.test(value)) return { ok: false, message: fr.validation.emailInvalid };
  return { ok: true, value };
}

/** Garde seulement les chiffres (le clavier ou un collage peut ajouter des espaces). */
export function cleanCode(input: string): string {
  return input.replace(/\D/g, '').slice(0, OTP_LENGTH);
}

export function validateCode(input: string): Validation<string> {
  const value = cleanCode(input);
  if (value.length !== OTP_LENGTH) return { ok: false, message: fr.validation.codeInvalid };
  return { ok: true, value };
}
