import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';

import { sendEmailCode } from '@/features/auth/api';
import { isDemoEmail } from '@/features/auth/demo';
import { BoutonBraise } from '@/features/auth/grotte/BoutonBraise';
import { CadreGrotte, ChampGrotte, ErreurGrotte, TexteGrotte } from '@/features/auth/grotte/CadreGrotte';
import { Paroi } from '@/features/auth/grotte/Paroi';
import { useMouvementReduit } from '@/features/auth/grotte/useMouvementReduit';
import { validateEmail } from '@/features/auth/validation';
import { fr } from '@/i18n/fr';
import { errorMessage } from '@/lib/errors';

/** Dans la grotte : le courriel de l'invitation, puis on reçoit un code. */
export default function EmailScreen() {
  const router = useRouter();
  const reduit = useMouvementReduit();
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
    <Paroi allumes={1} arret={reduit}>
      <StatusBar style="light" />
      <CadreGrotte titre={fr.signIn.emailTitle} onBack={() => router.back()}>
        <TexteGrotte>{fr.signIn.emailBody}</TexteGrotte>
        <ChampGrotte
          accessibilityLabel={fr.signIn.emailLabel}
          placeholder={fr.signIn.emailPlaceholder}
          value={email}
          onChangeText={(value) => {
            setEmail(value);
            setFieldError(null);
          }}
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
        <ErreurGrotte message={fieldError ?? (send.isError ? errorMessage(send.error) : null)} />
        <BoutonBraise
          label={send.isPending ? fr.signIn.sending : fr.signIn.send}
          onPress={submit}
          loading={send.isPending}
          arret={reduit}
          style={{ alignSelf: 'stretch' }}
        />
        <TexteGrotte petit>{fr.signIn.noPassword}</TexteGrotte>
      </CadreGrotte>
    </Paroi>
  );
}
