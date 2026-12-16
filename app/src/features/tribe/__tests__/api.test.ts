import {
  blockUser,
  cancelLinkRequest,
  DEFAULT_MAX_LINKS,
  fetchBlocked,
  fetchIncomingRequests,
  fetchMaxLinks,
  fetchRelationship,
  fetchTribeHealth,
  removeLink,
  respondToLinkRequest,
  searchProfiles,
  sendLinkRequest,
  unblockUser,
} from '../api';

type Result = { data: unknown; error: unknown };

const rpcCalls: [string, unknown][] = [];
let rpcResult: Result = { data: null, error: null };
let tables: Record<string, Result> = {};
const filters: string[] = [];

// Une requête sur une table : chaque filtre est noté, et la réponse arrive à la fin de la chaîne.
function tableQuery(table: string) {
  const result = () => tables[table] ?? { data: [], error: null };
  const chain = {
    select: () => chain,
    eq: (column: string, value: unknown) => {
      filters.push(`${table}.${column}=${String(value)}`);
      return chain;
    },
    in: (column: string, values: unknown[]) => {
      filters.push(`${table}.${column} in ${values.join(',')}`);
      return chain;
    },
    order: () => chain,
    maybeSingle: async () => result(),
    then: (resolve: (value: Result) => unknown) => Promise.resolve(result()).then(resolve),
  };
  return chain;
}

const mockSupabase = {
  rpc: jest.fn(async (name: string, args?: unknown) => {
    rpcCalls.push([name, args]);
    return rpcResult;
  }),
  from: (table: string) => tableQuery(table),
};

jest.mock('@/lib/supabase', () => ({ getSupabase: () => mockSupabase }));

beforeEach(() => {
  rpcCalls.length = 0;
  filters.length = 0;
  rpcResult = { data: null, error: null };
  tables = {};
});

describe('fetchTribeHealth', () => {
  it('rend l’activité de chaque membre', async () => {
    rpcResult = {
      data: [{ member_id: 'm1', interactions: 0, linked_since: '2026-01-01T00:00:00Z' }],
      error: null,
    };
    expect(await fetchTribeHealth()).toEqual([
      { memberId: 'm1', interactions: 0, linkedSince: '2026-01-01T00:00:00Z' },
    ]);
    expect(rpcCalls[0]?.[0]).toBe('tribe_health');
  });
});

describe('actions sur un lien', () => {
  it('appelle la bonne fonction de la base pour chaque action', async () => {
    await sendLinkRequest('p1');
    await respondToLinkRequest('r1', true);
    await respondToLinkRequest('r2', false);
    await cancelLinkRequest('r3');
    await removeLink('p2');
    await blockUser('p3');
    await unblockUser('p4');
    expect(rpcCalls).toEqual([
      ['send_link_request', { p_addressee: 'p1' }],
      ['respond_to_link_request', { p_request_id: 'r1', p_accept: true }],
      ['respond_to_link_request', { p_request_id: 'r2', p_accept: false }],
      ['cancel_link_request', { p_request_id: 'r3' }],
      ['remove_link', { p_other: 'p2' }],
      ['block_user', { p_other: 'p3' }],
      ['unblock_user', { p_other: 'p4' }],
    ]);
  });

  it('laisse remonter le refus de la base (tribu pleine)', async () => {
    rpcResult = { data: null, error: { message: 'tribe_full' } };
    await expect(sendLinkRequest('p1')).rejects.toEqual({ message: 'tribe_full' });
  });
});

describe('searchProfiles', () => {
  it('rend une liste vide quand la base ne trouve rien', async () => {
    expect(await searchProfiles('ca')).toEqual([]);
    expect(rpcCalls).toEqual([['search_profiles', { p_query: 'ca' }]]);
  });
});

describe('fetchRelationship', () => {
  it('lit l’état et la demande en cours', async () => {
    rpcResult = { data: [{ status: 'request_received', request_id: 'r9' }], error: null };
    expect(await fetchRelationship('p1')).toEqual({ status: 'request_received', requestId: 'r9' });
  });

  it('traite un état inconnu ou absent comme « aucun lien »', async () => {
    rpcResult = { data: [{ status: 'surprise', request_id: null }], error: null };
    expect(await fetchRelationship('p1')).toEqual({ status: 'none', requestId: null });
    rpcResult = { data: [], error: null };
    expect(await fetchRelationship('p1')).toEqual({ status: 'none', requestId: null });
  });
});

describe('fetchIncomingRequests', () => {
  it('ne demande que mes demandes en attente et y joint les profils visibles', async () => {
    tables = {
      link_requests: {
        data: [
          { id: 'r1', requester_id: 'a', created_at: '2026-12-16T10:00:00Z' },
          { id: 'r2', requester_id: 'fantome', created_at: '2026-12-15T10:00:00Z' },
        ],
        error: null,
      },
      profiles: { data: [{ id: 'a', username: 'alice' }], error: null },
    };
    const requests = await fetchIncomingRequests('moi');
    expect(filters).toEqual([
      'link_requests.addressee_id=moi',
      'link_requests.status=pending',
      'profiles.id in a,fantome',
    ]);
    // La personne dont le profil n'est plus visible n'apparaît pas.
    expect(requests).toEqual([
      { id: 'r1', createdAt: '2026-12-16T10:00:00Z', from: { id: 'a', username: 'alice' } },
    ]);
  });

  it('ne lit pas les profils quand il n’y a aucune demande', async () => {
    expect(await fetchIncomingRequests('moi')).toEqual([]);
    expect(filters).toEqual(['link_requests.addressee_id=moi', 'link_requests.status=pending']);
  });
});

describe('fetchBlocked', () => {
  it('rend le nom des personnes bloquées, rien d’autre', async () => {
    rpcResult = {
      data: [{ id: 'b', username: 'bob', display_name: 'Bob', blocked_at: '2026-12-16T10:00:00Z' }],
      error: null,
    };
    expect(await fetchBlocked()).toEqual([{ id: 'b', username: 'bob', displayName: 'Bob' }]);
  });
});

describe('fetchMaxLinks', () => {
  it('lit la limite dans les réglages de la base', async () => {
    tables = { app_settings: { data: { value: 150 }, error: null } };
    expect(await fetchMaxLinks()).toBe(150);
  });

  it('retombe sur 200 si le réglage est absent ou invalide', async () => {
    tables = { app_settings: { data: null, error: null } };
    expect(await fetchMaxLinks()).toBe(DEFAULT_MAX_LINKS);
    tables = { app_settings: { data: { value: 'beaucoup' }, error: null } };
    expect(await fetchMaxLinks()).toBe(DEFAULT_MAX_LINKS);
  });
});
