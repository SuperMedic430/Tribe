import { fr } from '@/i18n/fr';

// Traduit une erreur technique en un message clair, en français.
// On n'affiche jamais le message brut : il peut être en anglais ou révéler un détail interne.

type ErrorLike = { message?: unknown; code?: unknown; status?: unknown; name?: unknown };

const BUSINESS_ERRORS: Record<string, string> = {
  username_invalid: fr.validation.usernameInvalid,
  username_reserved: fr.validation.usernameReserved,
  username_taken: fr.validation.usernameTaken,
  display_name_invalid: fr.validation.displayNameRequired,
  tribe_full: fr.tribe.errors.full,
  already_linked: fr.tribe.errors.alreadyLinked,
  request_already_pending: fr.tribe.errors.alreadyPending,
  request_not_found: fr.tribe.errors.requestGone,
  user_not_found: fr.tribe.errors.personGone,
  not_linked: fr.tribe.errors.notLinked,
  post_empty: fr.post.errors.empty,
  post_too_long: fr.compose.problems.tooLong,
  video_too_long: fr.compose.problems.videoTooLong,
  too_many_media: fr.post.errors.tooManyMedia,
  media_missing: fr.post.errors.mediaMissing,
  media_invalid: fr.post.errors.mediaInvalid,
  content_not_found: fr.post.goneBody,
  post_invalid: fr.post.goneBody,
};

function asErrorLike(error: unknown): ErrorLike {
  return typeof error === 'object' && error !== null ? (error as ErrorLike) : {};
}

export function errorMessage(error: unknown): string {
  const { message, code, status, name } = asErrorLike(error);
  const text = typeof message === 'string' ? message : '';
  const errorCode = typeof code === 'string' ? code : '';

  for (const [key, translated] of Object.entries(BUSINESS_ERRORS)) {
    if (text.includes(key)) return translated;
  }
  // 23505 : une valeur unique existe déjà (ici, le nom d'utilisateur).
  if (errorCode === '23505') return fr.validation.usernameTaken;

  if (status === 429 || errorCode.includes('rate_limit')) return fr.errors.rateLimited;
  if (
    errorCode === 'otp_expired' ||
    errorCode === 'invalid_credentials' ||
    /token has expired or is invalid/i.test(text)
  ) {
    return fr.errors.codeWrong;
  }
  if (errorCode === 'signup_disabled' || errorCode === 'otp_disabled' || /signups not allowed/i.test(text)) {
    return fr.errors.signupsClosed;
  }
  if (name === 'AuthRetryableFetchError' || /network request failed|failed to fetch/i.test(text)) {
    return fr.errors.network;
  }
  return fr.errors.generic;
}
