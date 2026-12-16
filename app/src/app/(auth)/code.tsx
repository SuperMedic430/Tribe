import { useMutation } from '@tanstack/react-query';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text as NativeText, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { ErrorText } from '@/components/ErrorText';
import { FormScreen } from '@/components/FormScreen';
import { TextField } from '@/components/TextField';
import { sendEmailCode, signInDemo, verifyEmailCode } from '@/features/auth/api';
import { isDemoEmail } from '@/features/auth/demo';
import { CadreGrotte, ErreurGrotte, TexteGrotte } from '@/features/auth/grotte/CadreGrotte';
import { grotte } from '@/features/auth/grotte/couleurs';
import { Paroi } from '@/features/auth/grotte/Paroi';
import { useMouvementReduit } from '@/features/auth/grotte/useMouvementReduit';
import { cleanCode, OTP_LENGTH, validateCode, validateEmail } from '@/features/auth/validation';
import { fr } from '@/i18n/fr';
import { errorMessage } from '@/lib/errors';
import { fonts } from '@/theme';

const RESEND_DELAY_SECONDS = 60;

/** Pour le compte de démonstration, un refus veut dire « mauvais mot de passe », pas « code expiré ». */
function demoError(error: unknown): string {
  const code = typeof error === 'object' && error !== null && 'code' in error ? error.code : null;
  return code === 'invalid_credentials' ? fr.signIn.demoWrong : errorMessage(error);
}

export default function CodeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const reduit = useMouvementReduit();
  const params = useLocalSearchParams<{ email?: string }>();
  const email = validateEmail(params.email ?? '');
  const demo = email.ok && isDemoEmail(email.value);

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
    mutationFn: ({ to, token }: { to: string; token: string }) =>
      demo ? signInDemo(to, token) : verifyEmailCode(to, token),
    onError: () => setCode(''),
  });
  const resend = useMutation({ mutationFn: sendEmailCode, onSuccess: () => setWait(RESEND_DELAY_SECONDS) });

  if (!email.ok) return <Redirect href="/courriel" />;

  const submit = (input: string) => {
    if (demo) {
      if (input.length === 0) {
        setFieldError(fr.signIn.demoMissing);
        return;
      }
      setFieldError(null);
      verify.mutate({ to: email.value, token: input });
      return;
    }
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

  if (demo) {
    return (
      <FormScreen title={fr.signIn.demoTitle} body={fr.signIn.demoBody} onBack={() => router.back()}>
        <TextField
          label={fr.signIn.demoLabel}
          value={code}
          onChangeText={(input) => {
            setCode(input);
            setFieldError(null);
          }}
          error={fieldError}
          autoFocus
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="off"
          returnKeyType="done"
          onSubmitEditing={() => submit(code)}
        />
        <ErrorText message={verify.isError ? demoError(verify.error) : null} />
        <Button label={fr.signIn.verify} onPress={() => submit(code)} loading={verify.isPending} />
      </FormScreen>
    );
  }

  const failure = verify.isError ? verify.error : resend.isError ? resend.error : null;
  const complet = code.length === OTP_LENGTH && !verify.isError;

  // Le feu est au-dessus du texte : le clavier des chiffres prend le bas de l'écran.
  return (
    <Paroi allumes={code.length} feuEnHaut embrase={complet} arret={reduit}>
      <StatusBar style="light" />
      <CadreGrotte titre={fr.signIn.codeTitle} onBack={() => router.back()} haut={insets.top + 224}>
        <TexteGrotte>{fr.signIn.codeBody(email.value)}</TexteGrotte>
        <Cases code={code} onChange={onChange} onSubmit={() => submit(code)} />
        <ErreurGrotte message={fieldError ?? (failure ? errorMessage(failure) : null)} />
        {resend.isSuccess && !failure ? (
          <TexteGrotte petit>{fr.signIn.resent}</TexteGrotte>
        ) : (
          <TexteGrotte petit>{fr.signIn.codeHint}</TexteGrotte>
        )}
        <View style={styles.liens}>
          <Pressable
            accessibilityRole="button"
            disabled={wait > 0 || resend.isPending}
            onPress={() => resend.mutate(email.value)}
            style={styles.lien}>
            <NativeText style={[styles.lienTexte, wait > 0 && styles.lienInactif]}>
              {wait > 0 ? fr.signIn.resendIn(wait) : fr.signIn.resend}
            </NativeText>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.lien}>
            <NativeText style={styles.lienTexte}>{fr.signIn.changeEmail}</NativeText>
          </Pressable>
        </View>
      </CadreGrotte>
    </Paroi>
  );
}

const RAYONS = [
  {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 12,
    borderBottomRightRadius: 15,
    borderBottomLeftRadius: 11,
  },
  {
    borderTopLeftRadius: 12,
    borderTopRightRadius: 16,
    borderBottomRightRadius: 11,
    borderBottomLeftRadius: 15,
  },
  {
    borderTopLeftRadius: 15,
    borderTopRightRadius: 11,
    borderBottomRightRadius: 16,
    borderBottomLeftRadius: 12,
  },
  {
    borderTopLeftRadius: 11,
    borderTopRightRadius: 15,
    borderBottomRightRadius: 12,
    borderBottomLeftRadius: 16,
  },
  {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 13,
    borderBottomRightRadius: 11,
    borderBottomLeftRadius: 14,
  },
  {
    borderTopLeftRadius: 13,
    borderTopRightRadius: 16,
    borderBottomRightRadius: 14,
    borderBottomLeftRadius: 11,
  },
];

/** Six cases peintes. Un vrai champ invisible par-dessus reçoit la saisie, le collage et le code proposé par iOS. */
function Cases({
  code,
  onChange,
  onSubmit,
}: {
  code: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
}) {
  return (
    <View style={styles.cases}>
      {RAYONS.map((rayon, i) => {
        const plein = i < code.length;
        const actif = i === code.length;
        return (
          <View key={i} style={[styles.case, rayon, plein && styles.casePleine, actif && styles.caseActive]}>
            <NativeText style={styles.chiffre}>{code[i] ?? ''}</NativeText>
            {actif ? <View style={styles.curseur} /> : null}
          </View>
        );
      })}
      <TextInput
        value={code}
        onChangeText={onChange}
        onSubmitEditing={onSubmit}
        accessibilityLabel={fr.signIn.codeLabel}
        autoFocus
        keyboardType="number-pad"
        inputMode="numeric"
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        maxLength={OTP_LENGTH + 2}
        caretHidden
        selectionColor="transparent"
        style={styles.saisie}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  cases: { flexDirection: 'row', gap: 8, marginTop: 10 },
  case: {
    width: 48,
    height: 64,
    borderWidth: 2,
    borderColor: 'rgba(244,238,227,0.22)',
    backgroundColor: 'rgba(244,238,227,0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  casePleine: {
    borderColor: grotte.accent,
    backgroundColor: 'rgba(232,135,90,0.18)',
    shadowColor: grotte.accent,
    shadowOpacity: 0.55,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
  },
  caseActive: { borderColor: 'rgba(244,238,227,0.6)' },
  chiffre: { fontFamily: fonts.display, fontSize: 40, lineHeight: 46, color: grotte.ocreJauneVif },
  curseur: {
    position: 'absolute',
    bottom: 12,
    left: 14,
    right: 14,
    height: 2,
    backgroundColor: grotte.ocreJauneVif,
  },
  saisie: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    color: 'transparent',
    fontSize: 16,
    backgroundColor: 'transparent',
  },
  liens: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 22, marginTop: 2 },
  lien: { minHeight: 44, justifyContent: 'center' },
  lienTexte: {
    fontFamily: fonts.bodyMedium,
    fontSize: 14,
    color: grotte.kaolin,
    textDecorationLine: 'underline',
  },
  lienInactif: { color: grotte.textMuted, textDecorationLine: 'none' },
});
