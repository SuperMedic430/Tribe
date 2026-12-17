import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useSession } from '@/auth/SessionProvider';

import {
  completeProfile,
  deleteAccount,
  fetchProfile,
  removeAvatarFile,
  signedAvatarUrl,
  updateProfile,
  uploadAvatar,
  uploadCover,
  type Profile,
} from './api';

const profileKey = (userId: string | undefined) => ['profile', userId] as const;

/** Le profil de la personne connectée. */
export function useMyProfile() {
  const { session } = useSession();
  const userId = session?.user.id;
  return useQuery({
    queryKey: profileKey(userId),
    queryFn: () => fetchProfile(userId as string),
    enabled: userId !== undefined,
  });
}

/** L'adresse temporaire d'une photo de profil. Renouvelée avant qu'elle n'expire. */
export function useAvatarUrl(path: string | null | undefined) {
  return useQuery({
    queryKey: ['avatar-url', path],
    queryFn: () => signedAvatarUrl(path as string),
    enabled: typeof path === 'string' && path.length > 0,
    staleTime: 45 * 60 * 1000,
    gcTime: 50 * 60 * 1000,
  });
}

function useSetProfile() {
  const queryClient = useQueryClient();
  return (profile: Profile) => queryClient.setQueryData(profileKey(profile.id), profile);
}

export function useCompleteProfile() {
  const setProfile = useSetProfile();
  return useMutation({
    mutationFn: ({ username, displayName }: { username: string; displayName: string }) =>
      completeProfile(username, displayName),
    onSuccess: setProfile,
  });
}

type ProfileEdit = {
  profile: Profile;
  username: string;
  displayName: string;
  bio: string;
  /** undefined : photo inchangée ; null : photo retirée ; sinon la nouvelle image. */
  avatar?: ArrayBuffer | null;
};

export function useSaveProfile() {
  const setProfile = useSetProfile();
  return useMutation({
    mutationFn: async ({ profile, username, displayName, bio, avatar }: ProfileEdit) => {
      if (username !== profile.username || displayName !== profile.display_name) {
        await completeProfile(username, displayName);
      }
      let avatarPath = profile.avatar_path;
      if (avatar === null && profile.avatar_path) {
        avatarPath = null;
      } else if (avatar) {
        avatarPath = await uploadAvatar(profile.id, avatar, profile.avatar_path);
      }
      const saved = await updateProfile(profile.id, { bio, avatar_path: avatarPath });
      if (avatar === null && profile.avatar_path)
        await removeAvatarFile(profile.avatar_path).catch(() => undefined);
      return saved;
    },
    onSuccess: setProfile,
  });
}

/** Change l'image de fond du profil. */
export function useSaveCover() {
  const setProfile = useSetProfile();
  return useMutation({
    mutationFn: async ({ profile, image }: { profile: Profile; image: ArrayBuffer }) => {
      const coverPath = await uploadCover(profile.id, image, profile.cover_path);
      return updateProfile(profile.id, { cover_path: coverPath });
    },
    onSuccess: setProfile,
  });
}

export function useDeleteAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => deleteAccount(userId),
    onSuccess: () => queryClient.clear(),
  });
}
