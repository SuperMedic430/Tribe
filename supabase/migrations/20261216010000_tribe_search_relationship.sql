-- Étape 3 · Ma tribu
-- Les liens, demandes et blocages existent depuis le schéma initial.
-- Cette migration ajoute ce qu'il faut à l'app pour les afficher :
--   * search_profiles   : chercher une personne par nom d'utilisateur ou nom affiché ;
--   * relationship_with : où j'en suis avec une personne (lien, demande, blocage) ;
--   * my_tribe          : les membres de ma tribu.
-- Les trois s'exécutent avec les droits de l'appelant : les règles de sécurité (RLS)
-- décident de ce qui est visible, ces fonctions n'ouvrent aucun accès de plus.

-- Recherche par début de nom d'utilisateur : index adapté à « like 'abc%' ».
create index if not exists profiles_username_prefix_idx
  on public.profiles (username text_pattern_ops);

-- -----------------------------------------------------------------------------
-- Recherche de personnes
-- -----------------------------------------------------------------------------
-- Au moins 2 caractères, 20 résultats au plus : on trouve quelqu'un qu'on connaît,
-- on ne parcourt pas la liste des membres.
create or replace function public.search_profiles(p_query text)
returns setof public.profiles
language sql
stable
security invoker
set search_path = ''
as $$
  with q as (
    select
      -- Un « @ » en tête est toléré ; % et _ sont pris comme du texte, pas comme des jokers.
      replace(replace(replace(lower(ltrim(btrim(coalesce(p_query, '')), '@')), '\', '\\'), '%', '\%'), '_', '\_') as term
  )
  select p.*
  from public.profiles p, q
  where char_length(q.term) >= 2
    and p.id <> (select auth.uid())
    and p.onboarded_at is not null
    and (p.username like q.term || '%' or lower(p.display_name) like '%' || q.term || '%')
  order by (p.username like q.term || '%') desc, p.username
  limit 20;
$$;

-- -----------------------------------------------------------------------------
-- Ma relation avec une personne
-- -----------------------------------------------------------------------------
-- status : self | linked | request_sent | request_received | blocked | none
-- « blocked » veut dire que JE l'ai bloquée. Si c'est elle qui m'a bloqué, la réponse
-- est « none » : on ne révèle pas un blocage à la personne bloquée.
create or replace function public.relationship_with(p_other uuid)
returns table (status text, request_id uuid)
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
  v_request public.link_requests;
begin
  if v_me is null then
    raise exception 'not_authenticated' using errcode = '42501';
  end if;
  if p_other = v_me then
    return query select 'self'::text, null::uuid;
    return;
  end if;
  if exists (select 1 from public.blocks b where b.blocker_id = v_me and b.blocked_id = p_other) then
    return query select 'blocked'::text, null::uuid;
    return;
  end if;
  if exists (
    select 1 from public.links l
    where l.user_a = least(v_me, p_other) and l.user_b = greatest(v_me, p_other)
  ) then
    return query select 'linked'::text, null::uuid;
    return;
  end if;

  select r.* into v_request
  from public.link_requests r
  where r.status = 'pending'
    and ((r.requester_id = v_me and r.addressee_id = p_other)
      or (r.requester_id = p_other and r.addressee_id = v_me));

  if found then
    return query select
      case when v_request.requester_id = v_me then 'request_sent' else 'request_received' end,
      v_request.id;
    return;
  end if;

  return query select 'none'::text, null::uuid;
end;
$$;

-- -----------------------------------------------------------------------------
-- Les membres de ma tribu
-- -----------------------------------------------------------------------------
create or replace function public.my_tribe()
returns setof public.profiles
language sql
stable
security invoker
set search_path = ''
as $$
  select p.*
  from public.links l
  join public.profiles p
    on p.id = case when l.user_a = (select auth.uid()) then l.user_b else l.user_a end
  where (select auth.uid()) in (l.user_a, l.user_b)
  order by lower(p.display_name), p.username;
$$;

-- -----------------------------------------------------------------------------
-- Les personnes que j'ai bloquées
-- -----------------------------------------------------------------------------
-- Un blocage rend les deux profils invisibles l'un pour l'autre. Sans cette liste,
-- on ne pourrait plus jamais retrouver une personne bloquée pour la débloquer.
-- La fonction contourne donc la règle de lecture des profils, mais seulement pour
-- mes propres blocages, et ne rend que le nom : ni bio, ni photo.
create or replace function public.my_blocked()
returns table (id uuid, username text, display_name text, blocked_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id, p.username::text, p.display_name, b.created_at
  from public.blocks b
  join public.profiles p on p.id = b.blocked_id
  where b.blocker_id = (select auth.uid())
  order by b.created_at desc;
$$;

revoke execute on function public.search_profiles(text) from public, anon;
revoke execute on function public.relationship_with(uuid) from public, anon;
revoke execute on function public.my_tribe() from public, anon;
grant execute on function public.search_profiles(text) to authenticated;
grant execute on function public.relationship_with(uuid) to authenticated;
grant execute on function public.my_tribe() to authenticated;
revoke execute on function public.my_blocked() from public, anon;
grant execute on function public.my_blocked() to authenticated;
