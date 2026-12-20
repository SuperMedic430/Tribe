import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

import { useSession } from '@/auth/SessionProvider';
import { fetchProfile, type Profile } from '@/features/profile/api';

import {
  blockUser,
  cancelLinkRequest,
  DEFAULT_MAX_LINKS,
  fetchBlocked,
  fetchIncomingRequests,
  fetchMaxLinks,
  fetchMyTribe,
  fetchOutgoingRequests,
  fetchTribeHealth,
  fetchRelationship,
  removeLink,
  respondToLinkRequest,
  searchProfiles,
  sendLinkRequest,
  unblockUser,
  fetchLinkCount,
} from './api';
import { quietMemberIds } from './health';
import { canSearch, cleanSearch, type PersonAction } from './relationship';

const SEARCH_DEBOUNCE_MS = 350;

// Toutes les données de la tribu partagent la racine « tribe » :
// après une action, on les rafraîchit toutes d'un seul geste.
const tribeRoot = ['tribe'] as const;

/** Cherche des personnes pendant la saisie, après une courte pause. */
export function useSearchProfiles(input: string) {
  const term = canSearch(input) ? cleanSearch(input) : null;
  const [settled, setSettled] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setSettled(term), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [term]);

  const query = useQuery({
    queryKey: [...tribeRoot, 'search', settled],
    queryFn: () => searchProfiles(settled as string),
    enabled: settled !== null,
    staleTime: 15_000,
  });

  return { ...query, active: term !== null, waiting: term !== settled || query.isFetching };
}

/** Le profil d'une autre personne. `null` : introuvable ou invisible pour moi. */
export function usePerson(id: string | undefined) {
  return useQuery({
    queryKey: [...tribeRoot, 'person', id],
    queryFn: () => fetchProfile(id as string),
    enabled: id !== undefined,
  });
}

export function useRelationship(id: string | undefined) {
  return useQuery({
    queryKey: [...tribeRoot, 'relationship', id],
    queryFn: () => fetchRelationship(id as string),
    enabled: id !== undefined,
    staleTime: 0,
  });
}

/** Le nombre de membres de la tribu d'une personne : les points allumés autour de sa photo. */
export function useLinkCount(userId: string | undefined) {
  return useQuery({
    queryKey: [...tribeRoot, 'count', userId],
    queryFn: () => fetchLinkCount(userId as string),
    enabled: userId !== undefined,
  });
}

export function useMyTribe() {
  return useQuery({ queryKey: [...tribeRoot, 'members'], queryFn: fetchMyTribe });
}

/** Les membres avec qui je n'échange plus, du plus ancien lien au plus récent. */
export function useQuietMembers(): Profile[] {
  const members = useMyTribe();
  const health = useQuery({ queryKey: [...tribeRoot, 'health'], queryFn: fetchTribeHealth });
  if (!members.data || !health.data) return [];
  const ids = quietMemberIds(health.data, new Date());
  const byId = new Map(members.data.map((member) => [member.id, member]));
  return ids.flatMap((id) => byId.get(id) ?? []);
}

export function useIncomingRequests() {
  const { session } = useSession();
  const userId = session?.user.id;
  return useQuery({
    queryKey: [...tribeRoot, 'incoming', userId],
    queryFn: () => fetchIncomingRequests(userId as string),
    enabled: userId !== undefined,
  });
}

export function useOutgoingRequests() {
  const { session } = useSession();
  const userId = session?.user.id;
  return useQuery({
    queryKey: [...tribeRoot, 'outgoing', userId],
    queryFn: () => fetchOutgoingRequests(userId as string),
    enabled: userId !== undefined,
  });
}

export function useBlocked() {
  return useQuery({ queryKey: [...tribeRoot, 'blocked'], queryFn: fetchBlocked });
}

/** La taille maximale de la tribu, lue dans les réglages de la base. */
export function useMaxLinks(): number {
  const query = useQuery({
    queryKey: [...tribeRoot, 'max-links'],
    queryFn: fetchMaxLinks,
    staleTime: 60 * 60 * 1000,
  });
  return query.data ?? DEFAULT_MAX_LINKS;
}

type ActionInput = { action: PersonAction; personId: string; requestId: string | null };

async function run({ action, personId, requestId }: ActionInput): Promise<void> {
  switch (action) {
    case 'request':
      return sendLinkRequest(personId);
    case 'remove':
      return removeLink(personId);
    case 'block':
      return blockUser(personId);
    case 'unblock':
      return unblockUser(personId);
    case 'cancel':
    case 'accept':
    case 'decline':
      // Sans demande connue, l'état affiché est périmé : on laisse la base le dire.
      if (requestId === null) throw new Error('request_not_found');
      if (action === 'cancel') return cancelLinkRequest(requestId);
      return respondToLinkRequest(requestId, action === 'accept');
  }
}

/** Lance une action sur une personne, puis rafraîchit tout ce qui concerne la tribu. */
export function usePersonAction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: run,
    // Réussite ou échec, l'état a pu changer (une demande déjà annulée, une tribu pleine…).
    onSettled: () => queryClient.invalidateQueries({ queryKey: tribeRoot }),
  });
}
