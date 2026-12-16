import { useMutation } from '@tanstack/react-query';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';

import { Button } from '@/components/Button';
import { ErrorText } from '@/components/ErrorText';
import { FormScreen } from '@/components/FormScreen';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import { sendEmailCode, verifyEmailCode } from '@/features/auth/api';
import { cleanCode, OTP_LENGTH, validateCode, validateEmail } from '@/features/auth/validation';
import { fr } from '@/i18n/fr';
import { errorMessage } from '@/lib/errors';

const RESEND_DELAY_SECONDS = 60;

export default function CodeScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string }>();
  const email = validateEmail(params.email ?? '');

  const [code, setCode] = useState('');
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [wait, setWait] = useState(RESEND_DELAY_SECONDS);

  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  // Une fois le code accepté, la session change et l'app passe d'elle-même à l'écran suivant.
  const verify = useMutation({
    mutationFn: ({ to, token }: { to: string; token: string }) => verifyEmailCode(to, token),
    onError: () => setCode(''),
  });
  const resend = useMutation({ mutationFn: sendEmailCode, onSuccess: () => setWait(RESEND_DELAY_SECONDS) });

  if (!email.ok) return <Redirect href="/courriel" />;

  const submit = (input: string) => {
    const checked = validateCode(input);
    if (!checked.ok) {
      setFieldError(checked.message);
      return;
    }
    setFieldError(null);
    verify.mutate({ to: email.value, token: checked.value });
  };

  const onChange = (input: string) => {
    const next = cleanCode(input);
    setCode(next);
    setFieldError(null);
    // Dès que les 6 chiffres sont là (saisis ou collés), on vérifie sans autre geste.
    if (next.length === OTP_LENGTH && !verify.isPending) submit(next);
  };

  const failure = verify.isError ? verify.error : resend.isError ? resend.error : null;

  return (
    <FormScreen
      title={fr.signIn.codeTitle}
      body={fr.signIn.codeBody(email.value)}
      onBack={() => router.back()}>
      <TextField
        label={fr.signIn.codeLabel}
        value={code}
        onChangeText={onChange}
        error={fieldError}
        autoFocus
        keyboardType="number-pad"
        inputMode="numeric"
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        maxLength={OTP_LENGTH + 2}
        returnKeyType="done"
        onSubmitEditing={() => submit(code)}
      />
      <ErrorText message={failure ? errorMessage(failure) : null} />
      {resend.isSuccess && !failure ? (
        <Text variant="caption" tone="muted" accessibilityLiveRegion="polite">
          {fr.signIn.resent}
        </Text>
      ) : null}
      <Button label={fr.signIn.verify} onPress={() => submit(code)} loading={verify.isPending} />
      <Button
        label={wait > 0 ? fr.signIn.resendIn(wait) : fr.signIn.resend}
        variant="ghost"
        disabled={wait > 0}
        loading={resend.isPending}
        onPress={() => resend.mutate(email.value)}
      />
    </FormScreen>
  );
}
