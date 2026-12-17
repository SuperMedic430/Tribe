import type { Database } from '@/lib/database.types';
import { getSupabase } from '@/lib/supabase';

export type Profile = Database['public']['Tables']['profiles']['Row'];

const AVATARS = 'avatars';
/** Les compartiments où une personne range ses fichiers, sous <son id>/… */
const MEDIA_BUCKETS = ['avatars', 'posts'] as const;
const SIGNED_URL_SECONDS = 60 * 60;

export async function fetchProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await getSupabase().from('profiles').select('*').eq('id', userId).maybeSingle();
  if (error) throw error;
  return data;
}

export async function isUsernameAvailable(username: string): Promise<boolean> {
  const { data, error } = await getSupabase().rpc('is_username_available', { p_username: username });
  if (error) throw error;
  return data === true;
}

/** Choisit le nom d'utilisateur et le nom affiché. La base valide tout de nouveau. */
export async function completeProfile(username: string, displayName: string): Promise<Profile> {
  const { data, error } = await getSupabase().rpc('complete_profile', {
    p_username: username,
    p_display_name: displayName,
  });
  if (error) throw error;
  return data;
}

export async function updateProfile(
  userId: string,
  changes: { bio?: string; avatar_path?: string | null; cover_path?: string | null },
): Promise<Profile> {
  const { data, error } = await getSupabase()
    .from('profiles')
    .update(changes)
    .eq('id', userId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

/** Adresse temporaire pour afficher une photo de profil (le compartiment est privé). */
export async function signedAvatarUrl(path: string): Promise<string> {
  const { data, error } = await getSupabase().storage.from(AVATARS).createSignedUrl(path, SIGNED_URL_SECONDS);
  if (error) throw error;
  return data.signedUrl;
}

/** Envoie une nouvelle photo de profil dans le dossier de la personne et renvoie son chemin. */
export async function uploadAvatar(
  userId: string,
  image: ArrayBuffer,
  previousPath: string | null,
): Promise<string> {
  const storage = getSupabase().storage.from(AVATARS);
  // Un nom nouveau à chaque fois : l'ancienne image ne reste dans aucun cache.
  const path = `${userId}/avatar-${Date.now()}.jpg`;
  const { error } = await storage.upload(path, image, { contentType: 'image/jpeg', upsert: false });
  if (error) throw error;
  if (previousPath) await storage.remove([previousPath]).catch(() => undefined);
  return path;
}

/** Envoie une nouvelle image de fond de profil et renvoie son chemin. Même dossier que la photo. */
export async function uploadCover(
  userId: string,
  image: ArrayBuffer,
  previousPath: string | null,
): Promise<string> {
  const storage = getSupabase().storage.from(AVATARS);
  const path = `${userId}/cover-${Date.now()}.jpg`;
  const { error } = await storage.upload(path, image, { contentType: 'image/jpeg', upsert: false });
  if (error) throw error;
  if (previousPath) await storage.remove([previousPath]).catch(() => undefined);
  return path;
}

export async function removeAvatarFile(path: string): Promise<void> {
  const { error } = await getSupabase().storage.from(AVATARS).remove([path]);
  if (error) throw error;
}

/** Efface tous les fichiers de la personne. Supabase interdit de le faire en SQL. */
async function deleteMyFiles(userId: string): Promise<void> {
  const supabase = getSupabase();
  for (const bucket of MEDIA_BUCKETS) {
    const storage = supabase.storage.from(bucket);
    for (;;) {
      const { data, error } = await storage.list(userId, { limit: 100 });
      if (error) throw error;
      // Un dossier n'a pas d'identifiant ; on ne retire que les fichiers.
      const files = (data ?? [])
        .filter((entry) => entry.id !== null)
        .map((entry) => `${userId}/${entry.name}`);
      if (files.length === 0) break;
      const removed = await storage.remove(files);
      if (removed.error) throw removed.error;
    }
  }
}

/** Supprime le compte : d'abord les fichiers, puis l'utilisateur et tout son contenu. */
export async function deleteAccount(userId: string): Promise<void> {
  const supabase = getSupabase();
  await deleteMyFiles(userId);
  const { error } = await supabase.rpc('delete_account');
  if (error) throw error;
  // Le compte n'existe plus : on efface simplement la session de ce téléphone.
  await supabase.auth.signOut({ scope: 'local' }).catch(() => undefined);
}
