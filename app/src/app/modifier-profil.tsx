import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { ErrorText } from '@/components/ErrorText';
import { FormScreen } from '@/components/FormScreen';
import { TextField } from '@/components/TextField';
import { PhotoPermissionError, pickAvatar, type PickedAvatar } from '@/features/profile/avatar-image';
import type { Profile } from '@/features/profile/api';
import { useAvatarUrl, useMyProfile, useSaveProfile } from '@/features/profile/hooks';
import { useUsernameCheck } from '@/features/profile/useUsernameCheck';
import {
  BIO_MAX,
  normalizeUsername,
  validateBio,
  validateDisplayName,
  validateUsername,
} from '@/features/profile/validation';
import { fr } from '@/i18n/fr';
import { errorMessage } from '@/lib/errors';
import { space } from '@/theme';

function EditProfileForm({ profile }: { profile: Profile }) {
  const router = useRouter();
  const save = useSaveProfile();
  const currentAvatar = useAvatarUrl(profile.avatar_path);

  const [displayName, setDisplayName] = useState(profile.display_name);
  const [username, setUsername] = useState(profile.username);
  const [bio, setBio] = useState(profile.bio);
  // undefined : photo inchangée ; null : photo retirée ; sinon la nouvelle photo.
  const [avatar, setAvatar] = useState<PickedAvatar | null | undefined>(undefined);
  const [errors, setErrors] = useState<{ displayName?: string; username?: string; bio?: string }>({});
  const [photoError, setPhotoError] = useState<string | null>(null);
  const availability = useUsernameCheck(username, profile.username);

  const shownAvatar = avatar === undefined ? currentAvatar.data : avatar?.uri;
  const hasPhoto = avatar === undefined ? profile.avatar_path !== null : avatar !== null;

  const choosePhoto = async () => {
    setPhotoError(null);
    try {
      const picked = await pickAvatar();
      if (picked) setAvatar(picked);
    } catch (error) {
      setPhotoError(
        error instanceof PhotoPermissionError ? fr.editProfile.photoPermission : fr.errors.generic,
      );
    }
  };

  const submit = () => {
    const name = validateDisplayName(displayName);
    const handle = validateUsername(username);
    const about = validateBio(bio);
    setErrors({
      displayName: name.ok ? undefined : name.message,
      username: handle.ok ? undefined : handle.message,
      bio: about.ok ? undefined : about.message,
    });
    if (!name.ok || !handle.ok || !about.ok) return;
    save.mutate(
      {
        profile,
        username: handle.value,
        displayName: name.value,
        bio: about.value,
        avatar: avatar === undefined ? undefined : (avatar?.data ?? null),
      },
      { onSuccess: () => router.back() },
    );
  };

  const usernameError =
    errors.username ?? (availability === 'taken' ? fr.onboarding.usernameUnavailable : undefined);

  return (
    <FormScreen title={fr.editProfile.title} onBack={() => router.back()}>
      <View style={styles.photo}>
        <Avatar uri={shownAvatar} name={displayName || profile.username} size={112} />
        <View style={styles.photoActions}>
          <Button label={fr.editProfile.changePhoto} variant="secondary" onPress={() => void choosePhoto()} />
          {hasPhoto ? (
            <Button label={fr.editProfile.removePhoto} variant="ghost" onPress={() => setAvatar(null)} />
          ) : null}
        </View>
      </View>
      <ErrorText message={photoError} />
      <TextField
        label={fr.onboarding.displayNameLabel}
        value={displayName}
        onChangeText={setDisplayName}
        error={errors.displayName}
        autoCapitalize="words"
        maxLength={60}
      />
      <TextField
        label={fr.onboarding.usernameLabel}
        prefix="@"
        value={username}
        onChangeText={(input) => setUsername(normalizeUsername(input))}
        error={usernameError}
        hint={availability === 'available' ? fr.onboarding.usernameAvailable : fr.onboarding.usernameHint}
        autoCapitalize="none"
        autoCorrect={false}
        maxLength={30}
      />
      <TextField
        label={fr.editProfile.bioLabel}
        placeholder={fr.editProfile.bioPlaceholder}
        value={bio}
        onChangeText={setBio}
        error={errors.bio}
        hint={`${Array.from(bio).length} / ${BIO_MAX}`}
        multiline
        maxLength={BIO_MAX * 2}
      />
      <ErrorText message={save.isError ? errorMessage(save.error) : null} />
      <Button label={fr.common.save} onPress={submit} loading={save.isPending} />
    </FormScreen>
  );
}

export default function EditProfileScreen() {
  const { data: profile } = useMyProfile();
  // Le formulaire démarre avec le profil chargé ; l'écran n'est accessible qu'avec un profil créé.
  return profile ? <EditProfileForm profile={profile} /> : null;
}

const styles = StyleSheet.create({
  photo: { flexDirection: 'row', alignItems: 'center', gap: space[4] },
  photoActions: { flex: 1, gap: space[2] },
});
