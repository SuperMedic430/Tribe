import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';

import { Button } from '@/components/Button';
import { ErrorText } from '@/components/ErrorText';
import { FormScreen } from '@/components/FormScreen';
import { TextField } from '@/components/TextField';
import { sendEmailCode } from '@/features/auth/api';
import { isDemoEmail } from '@/features/auth/demo';
import { validateEmail } from '@/features/auth/validation';
import { fr } from '@/i18n/fr';
import { errorMessage } from '@/lib/errors';

export default function EmailScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [fieldError, setFieldError] = useState<string | null>(null);

  const send = useMutation({
    mutationFn: sendEmailCode,
    onSuccess: (_data, sentTo) => router.push({ pathname: '/code', params: { email: sentTo } }),
  });

  const submit = () => {
    const checked = validateEmail(email);
    if (!checked.ok) {
      setFieldError(checked.message);
      return;
    }
    setFieldError(null);
    // Le compte de démonstration se connecte par mot de passe : aucun courriel n'est envoyé.
    if (isDemoEmail(checked.value)) {
      router.push({ pathname: '/code', params: { email: checked.value } });
      return;
    }
    send.mutate(checked.value);
  };

  return (
    <FormScreen title={fr.signIn.emailTitle} body={fr.signIn.emailBody} onBack={() => router.back()}>
      <TextField
        label={fr.signIn.emailLabel}
        placeholder={fr.signIn.emailPlaceholder}
        value={email}
        onChangeText={setEmail}
        error={fieldError}
        autoFocus
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        keyboardType="email-address"
        inputMode="email"
        returnKeyType="send"
        onSubmitEditing={submit}
      />
      <ErrorText message={send.isError ? errorMessage(send.error) : null} />
      <Button label={fr.signIn.send} onPress={submit} loading={send.isPending} />
    </FormScreen>
  );
}
