import type { Profile } from '@/features/profile/api';
import { getSupabase } from '@/lib/supabase';

/** Le profil qui porte ce nom d'utilisateur, ou null (inconnu, ou invisible à cause d'un blocage). */
export async function fetchProfileByUsername(username: string): Promise<Profile | null> {
  const { data, error } = await getSupabase()
    .from('profiles')
    .select('*')
    .eq('username', username)
    .maybeSingle();
  if (error) throw error;
  // Un compte qui n'a pas fini son inscription n'a pas encore de profil à montrer.
  return data?.onboarded_at ? data : null;
}
