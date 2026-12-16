import { fr } from '@/i18n/fr';

import { errorMessage } from '../errors';

describe('errorMessage', () => {
  it('traduit les erreurs de la base', () => {
    expect(errorMessage({ message: 'username_taken' })).toBe(fr.validation.usernameTaken);
    expect(errorMessage({ message: 'username_reserved' })).toBe(fr.validation.usernameReserved);
    expect(errorMessage({ code: '23505', message: 'duplicate key value' })).toBe(fr.validation.usernameTaken);
  });
  it('traduit les erreurs de connexion', () => {
    expect(errorMessage({ code: 'otp_expired', message: 'Token has expired or is invalid' })).toBe(
      fr.errors.codeWrong,
    );
    expect(errorMessage({ status: 429, code: 'over_email_send_rate_limit' })).toBe(fr.errors.rateLimited);
    expect(errorMessage({ name: 'AuthRetryableFetchError', message: 'Network request failed' })).toBe(
      fr.errors.network,
    );
  });
  it('ne montre jamais un message technique brut', () => {
    expect(errorMessage(new Error('relation "public.secret" does not exist'))).toBe(fr.errors.generic);
    expect(errorMessage('n’importe quoi')).toBe(fr.errors.generic);
    expect(errorMessage(null)).toBe(fr.errors.generic);
  });

  it('traduit les refus de la base sur la tribu', () => {
    expect(errorMessage({ message: 'tribe_full' })).toBe(fr.tribe.errors.full);
    expect(errorMessage({ message: 'already_linked' })).toBe(fr.tribe.errors.alreadyLinked);
    expect(errorMessage({ message: 'request_already_pending' })).toBe(fr.tribe.errors.alreadyPending);
    expect(errorMessage(new Error('request_not_found'))).toBe(fr.tribe.errors.requestGone);
    expect(errorMessage({ message: 'user_not_found' })).toBe(fr.tribe.errors.personGone);
    expect(errorMessage({ message: 'not_linked' })).toBe(fr.tribe.errors.notLinked);
  });
});
