import { useState } from 'react';

import { Button } from '@/components/Button';
import { ErrorText } from '@/components/ErrorText';
import { FormScreen } from '@/components/FormScreen';
import { TextField } from '@/components/TextField';
import { signOut } from '@/features/auth/api';
import { useCompleteProfile } from '@/features/profile/hooks';
import { useUsernameCheck } from '@/features/profile/useUsernameCheck';
import { normalizeUsername, validateDisplayName, validateUsername } from '@/features/profile/validation';
import { fr } from '@/i18n/fr';
import { errorMessage } from '@/lib/errors';

export default function CreateProfileScreen() {
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [errors, setErrors] = useState<{ displayName?: string; username?: string }>({});
  const complete = useCompleteProfile();
  const availability = useUsernameCheck(username);

  // Une fois le profil créé, l'app passe d'elle-même à l'accueil.
  const submit = () => {
    const name = validateDisplayName(displayName);
    const handle = validateUsername(username);
    setErrors({
      displayName: name.ok ? undefined : name.message,
      username: handle.ok ? undefined : handle.message,
    });
    if (name.ok && handle.ok) complete.mutate({ username: handle.value, displayName: name.value });
  };

  const usernameError =
    errors.username ?? (availability === 'taken' ? fr.onboarding.usernameUnavailable : undefined);

  return (
    <FormScreen title={fr.onboarding.title} body={fr.onboarding.body}>
      <TextField
        label={fr.onboarding.displayNameLabel}
        placeholder={fr.onboarding.displayNamePlaceholder}
        value={displayName}
        onChangeText={setDisplayName}
        error={errors.displayName}
        autoFocus
        autoCapitalize="words"
        autoComplete="name"
        textContentType="name"
        maxLength={60}
        returnKeyType="next"
      />
      <TextField
        label={fr.onboarding.usernameLabel}
        placeholder={fr.onboarding.usernamePlaceholder}
        prefix="@"
        value={username}
        onChangeText={(input) => setUsername(normalizeUsername(input))}
        error={usernameError}
        hint={availability === 'available' ? fr.onboarding.usernameAvailable : fr.onboarding.usernameHint}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="username-new"
        textContentType="username"
        maxLength={30}
        returnKeyType="done"
        onSubmitEditing={submit}
      />
      <ErrorText message={complete.isError ? errorMessage(complete.error) : null} />
      <Button label={fr.onboarding.submit} onPress={submit} loading={complete.isPending} />
      <Button
        label={fr.onboarding.signOut}
        variant="ghost"
        onPress={() => void signOut().catch(() => undefined)}
      />
    </FormScreen>
  );
}
