import type { Profile } from '@/features/profile/api';
import { getSupabase } from '@/lib/supabase';

// Tout ce qui touche à la tribu passe par des fonctions de la base :
// elles appliquent la limite de 200, les blocages et les droits. L'app ne fait qu'afficher.

export type RelationshipStatus = 'self' | 'linked' | 'request_sent' | 'request_received' | 'blocked' | 'none';

export type Relationship = { status: RelationshipStatus; requestId: string | null };

export type BlockedPerson = { id: string; username: string; displayName: string };

export type IncomingRequest = { id: string; createdAt: string; from: Profile };
export type OutgoingRequest = { id: string; createdAt: string; to: Profile };

const STATUSES: readonly RelationshipStatus[] = [
  'self',
  'linked',
  'request_sent',
  'request_received',
  'blocked',
  'none',
];

/** La limite de la tribu si la base ne répond pas. La base reste seule à l'appliquer. */
export const DEFAULT_MAX_LINKS = 200;

export async function searchProfiles(query: string): Promise<Profile[]> {
  const { data, error } = await getSupabase().rpc('search_profiles', { p_query: query });
  if (error) throw error;
  return data ?? [];
}

export async function fetchRelationship(otherId: string): Promise<Relationship> {
  const { data, error } = await getSupabase().rpc('relationship_with', { p_other: otherId });
  if (error) throw error;
  const row = data?.[0];
  const status = STATUSES.find((known) => known === row?.status) ?? 'none';
  return { status, requestId: row?.request_id ?? null };
}

/** Combien de membres compte la tribu d'une personne (jamais qui : seulement le nombre). */
export async function fetchLinkCount(userId: string): Promise<number> {
  const { data, error } = await getSupabase().rpc('link_count', { p_user: userId });
  if (error) throw error;
  return data ?? 0;
}

export async function fetchMyTribe(): Promise<Profile[]> {
  const { data, error } = await getSupabase().rpc('my_tribe');
  if (error) throw error;
  return data ?? [];
}

export type MemberActivity = { memberId: string; interactions: number; linkedSince: string };

/** Pour chaque membre de ma tribu : nos échanges des 90 derniers jours (J'aime et commentaires, dans les deux sens). */
export async function fetchTribeHealth(): Promise<MemberActivity[]> {
  const { data, error } = await getSupabase().rpc('tribe_health');
  if (error) throw error;
  return (data ?? []).map((row) => ({
    memberId: row.member_id,
    interactions: row.interactions,
    linkedSince: row.linked_since,
  }));
}

/** Les demandes de lien reçues et encore en attente, avec le profil de la personne. */
export async function fetchIncomingRequests(userId: string): Promise<IncomingRequest[]> {
  const supabase = getSupabase();
  const requests = await supabase
    .from('link_requests')
    .select('id, requester_id, created_at')
    .eq('addressee_id', userId)
    .eq('status', 'pending')
    .order('created_at', { ascending: false });
  if (requests.error) throw requests.error;
  if (requests.data.length === 0) return [];

  const profiles = await supabase
    .from('profiles')
    .select('*')
    .in(
      'id',
      requests.data.map((request) => request.requester_id),
    );
  if (profiles.error) throw profiles.error;
  const byId = new Map(profiles.data.map((profile) => [profile.id, profile]));

  // Une personne devenue invisible (blocage, compte supprimé) n'apparaît pas.
  return requests.data.flatMap((request) => {
    const from = byId.get(request.requester_id);
    return from ? [{ id: request.id, createdAt: request.created_at, from }] : [];
  });
}

/** Les demandes que j'ai envoyées et qui attendent encore une réponse. */
export async function fetchOutgoingRequests(userId: string): Promise<OutgoingRequest[]> {
  const supabase = getSupabase();
  const requests = await supabase
    .from('link_requests')
    .select('id, addressee_id, created_at')
    .eq('requester_id', userId)
    .eq('status', 'pending')
    .order('created_at', { ascending: false });
  if (requests.error) throw requests.error;
  if (requests.data.length === 0) return [];

  const profiles = await supabase
    .from('profiles')
    .select('*')
    .in(
      'id',
      requests.data.map((request) => request.addressee_id),
    );
  if (profiles.error) throw profiles.error;
  const byId = new Map(profiles.data.map((profile) => [profile.id, profile]));
  return requests.data.flatMap((request) => {
    const to = byId.get(request.addressee_id);
    return to ? [{ id: request.id, createdAt: request.created_at, to }] : [];
  });
}

/** Les personnes que j'ai bloquées. Leur profil m'est invisible : la base ne rend que leur nom. */
export async function fetchBlocked(): Promise<BlockedPerson[]> {
  const { data, error } = await getSupabase().rpc('my_blocked');
  if (error) throw error;
  return (data ?? []).map((row) => ({ id: row.id, username: row.username, displayName: row.display_name }));
}

export async function fetchMaxLinks(): Promise<number> {
  const { data, error } = await getSupabase()
    .from('app_settings')
    .select('value')
    .eq('key', 'max_links')
    .maybeSingle();
  if (error) throw error;
  const value = Number(data?.value);
  return Number.isInteger(value) && value > 0 ? value : DEFAULT_MAX_LINKS;
}

export async function sendLinkRequest(otherId: string): Promise<void> {
  const { error } = await getSupabase().rpc('send_link_request', { p_addressee: otherId });
  if (error) throw error;
}

export async function respondToLinkRequest(requestId: string, accept: boolean): Promise<void> {
  const { error } = await getSupabase().rpc('respond_to_link_request', {
    p_request_id: requestId,
    p_accept: accept,
  });
  if (error) throw error;
}

export async function cancelLinkRequest(requestId: string): Promise<void> {
  const { error } = await getSupabase().rpc('cancel_link_request', { p_request_id: requestId });
  if (error) throw error;
}

export async function removeLink(otherId: string): Promise<void> {
  const { error } = await getSupabase().rpc('remove_link', { p_other: otherId });
  if (error) throw error;
}

export async function blockUser(otherId: string): Promise<void> {
  const { error } = await getSupabase().rpc('block_user', { p_other: otherId });
  if (error) throw error;
}

export async function unblockUser(otherId: string): Promise<void> {
  const { error } = await getSupabase().rpc('unblock_user', { p_other: otherId });
  if (error) throw error;
}
