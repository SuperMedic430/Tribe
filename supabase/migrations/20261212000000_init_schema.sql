-- =============================================================================
-- Tribe : schéma initial
-- Règles appliquées côté serveur :
--   * liens mutuels, 200 au maximum par personne ;
--   * comptes privés : on ne voit que le contenu de sa tribu ;
--   * compteurs cachés : seules les réactions qu'on a laissées ou reçues sont lisibles ;
--   * retrait automatique d'un contenu au-delà d'un seuil de signalements ;
--   * blocage : coupe le lien et rend les comptes invisibles l'un pour l'autre.
-- Toutes les écritures sensibles passent par des fonctions (RPC) ; la sécurité
-- au niveau des lignes (RLS) est activée sur chaque table.
-- =============================================================================

create extension if not exists citext with schema extensions;

-- -----------------------------------------------------------------------------
-- Paramètres de l'application
-- -----------------------------------------------------------------------------

create table public.app_settings (
  key   text primary key,
  value jsonb not null
);

comment on table public.app_settings is
  'Réglages globaux (limites, seuils). Modifiables seulement par le rôle service.';

insert into public.app_settings (key, value) values
  ('max_links', '200'),
  ('report_threshold', '5'),       -- question ouverte n° 3 : à valider
  ('story_lifetime_hours', '24');

create or replace function public.setting_int(p_key text)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select (value #>> '{}')::integer from public.app_settings where key = p_key;
$$;

-- -----------------------------------------------------------------------------
-- Profils
-- -----------------------------------------------------------------------------

create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  username     extensions.citext not null unique
               check (username ~ '^[a-zA-Z0-9_.]{3,30}$'),
  display_name text not null default '' check (char_length(display_name) <= 60),
  bio          text not null default '' check (char_length(bio) <= 160),
  avatar_path  text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

comment on table public.profiles is
  'Profil public minimal (nom, photo, bio). Le contenu, lui, reste privé à la tribu.';

-- Crée le profil à l'inscription, avec le nom d'utilisateur passé dans
-- les métadonnées (options.data.username côté app).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'username', 'user_' || substr(replace(new.id::text, '-', ''), 1, 12)),
    coalesce(new.raw_user_meta_data ->> 'display_name', '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger profiles_touch_updated_at
  before update on public.profiles
  for each row execute function public.touch_updated_at();

-- -----------------------------------------------------------------------------
-- Blocages
-- -----------------------------------------------------------------------------

create table public.blocks (
  blocker_id uuid not null references public.profiles (id) on delete cascade,
  blocked_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

create index blocks_blocked_idx on public.blocks (blocked_id);

-- Vrai si l'un des deux a bloqué l'autre.
create or replace function public.is_blocked_between(a uuid, b uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.blocks
    where (blocker_id = a and blocked_id = b)
       or (blocker_id = b and blocked_id = a)
  );
$$;

-- -----------------------------------------------------------------------------
-- Liens (la tribu) et demandes de lien
-- -----------------------------------------------------------------------------

-- Un lien mutuel est stocké une seule fois, avec user_a < user_b.
create table public.links (
  user_a     uuid not null references public.profiles (id) on delete cascade,
  user_b     uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_a, user_b),
  check (user_a < user_b)
);

create index links_user_b_idx on public.links (user_b);

create type public.link_request_status as enum ('pending', 'accepted', 'declined', 'cancelled');

create table public.link_requests (
  id           uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles (id) on delete cascade,
  addressee_id uuid not null references public.profiles (id) on delete cascade,
  status       public.link_request_status not null default 'pending',
  created_at   timestamptz not null default now(),
  responded_at timestamptz,
  check (requester_id <> addressee_id)
);

-- Une seule demande en attente par paire, dans un sens comme dans l'autre.
create unique index link_requests_one_pending_per_pair
  on public.link_requests (least(requester_id, addressee_id), greatest(requester_id, addressee_id))
  where status = 'pending';

create index link_requests_addressee_idx on public.link_requests (addressee_id) where status = 'pending';
create index link_requests_requester_idx on public.link_requests (requester_id) where status = 'pending';

create or replace function public.is_linked(a uuid, b uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.links
    where user_a = least(a, b) and user_b = greatest(a, b)
  );
$$;

create or replace function public.link_count(p_user uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer from public.links where user_a = p_user or user_b = p_user;
$$;

-- Garde-fou ultime : la limite de 200 est vérifiée à chaque insertion de lien,
-- avec un verrou par personne pour éviter les courses entre deux acceptations.
create or replace function public.enforce_link_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_max integer := public.setting_int('max_links');
begin
  -- Verrous dans un ordre stable (user_a < user_b) : pas d'interblocage.
  perform pg_advisory_xact_lock(hashtextextended(new.user_a::text, 0));
  perform pg_advisory_xact_lock(hashtextextended(new.user_b::text, 0));

  if public.link_count(new.user_a) >= v_max or public.link_count(new.user_b) >= v_max then
    raise exception 'tribe_full' using
      errcode = 'P0001',
      hint = 'Une des deux tribus a déjà atteint la limite de liens.';
  end if;

  if public.is_blocked_between(new.user_a, new.user_b) then
    raise exception 'blocked' using errcode = 'P0001';
  end if;

  return new;
end;
$$;

create trigger links_enforce_limit
  before insert on public.links
  for each row execute function public.enforce_link_limit();

-- Envoyer une demande de lien. Si l'autre personne nous avait déjà fait une
-- demande, on l'accepte directement.
create or replace function public.send_link_request(p_addressee uuid)
returns public.link_requests
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
  v_request public.link_requests;
begin
  if v_me is null then
    raise exception 'not_authenticated' using errcode = '42501';
  end if;
  if p_addressee = v_me then
    raise exception 'cannot_link_self' using errcode = 'P0001';
  end if;
  if not exists (select 1 from public.profiles where id = p_addressee)
     or public.is_blocked_between(v_me, p_addressee) then
    raise exception 'user_not_found' using errcode = 'P0001';
  end if;
  if public.is_linked(v_me, p_addressee) then
    raise exception 'already_linked' using errcode = 'P0001';
  end if;
  if public.link_count(v_me) >= public.setting_int('max_links') then
    raise exception 'tribe_full' using errcode = 'P0001',
      hint = 'Retire quelqu''un de ta tribu avant d''en ajouter un autre.';
  end if;

  -- Demande inverse déjà en attente : on accepte.
  select * into v_request
  from public.link_requests
  where requester_id = p_addressee and addressee_id = v_me and status = 'pending';

  if found then
    return public.respond_to_link_request(v_request.id, true);
  end if;

  insert into public.link_requests (requester_id, addressee_id)
  values (v_me, p_addressee)
  returning * into v_request;

  return v_request;
exception
  when unique_violation then
    raise exception 'request_already_pending' using errcode = 'P0001';
end;
$$;

-- Accepter ou refuser une demande reçue.
create or replace function public.respond_to_link_request(p_request_id uuid, p_accept boolean)
returns public.link_requests
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
  v_request public.link_requests;
begin
  select * into v_request
  from public.link_requests
  where id = p_request_id and addressee_id = v_me and status = 'pending'
  for update;

  if not found then
    raise exception 'request_not_found' using errcode = 'P0001';
  end if;

  if p_accept then
    insert into public.links (user_a, user_b)
    values (least(v_request.requester_id, v_me), greatest(v_request.requester_id, v_me));
  end if;

  update public.link_requests
  set status = case when p_accept then 'accepted' else 'declined' end::public.link_request_status,
      responded_at = now()
  where id = p_request_id
  returning * into v_request;

  return v_request;
end;
$$;

-- Annuler une demande qu'on a envoyée.
create or replace function public.cancel_link_request(p_request_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.link_requests
  set status = 'cancelled', responded_at = now()
  where id = p_request_id and requester_id = auth.uid() and status = 'pending';

  if not found then
    raise exception 'request_not_found' using errcode = 'P0001';
  end if;
end;
$$;

-- Retirer quelqu'un de sa tribu.
create or replace function public.remove_link(p_other uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
begin
  delete from public.links
  where user_a = least(v_me, p_other) and user_b = greatest(v_me, p_other);

  if not found then
    raise exception 'not_linked' using errcode = 'P0001';
  end if;
end;
$$;

-- Bloquer : coupe le lien et annule les demandes en attente.
create or replace function public.block_user(p_other uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
begin
  if v_me is null or p_other = v_me then
    raise exception 'invalid_block' using errcode = 'P0001';
  end if;

  insert into public.blocks (blocker_id, blocked_id)
  values (v_me, p_other)
  on conflict do nothing;

  delete from public.links
  where user_a = least(v_me, p_other) and user_b = greatest(v_me, p_other);

  update public.link_requests
  set status = 'cancelled', responded_at = now()
  where status = 'pending'
    and ((requester_id = v_me and addressee_id = p_other)
      or (requester_id = p_other and addressee_id = v_me));
end;
$$;

create or replace function public.unblock_user(p_other uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.blocks where blocker_id = auth.uid() and blocked_id = p_other;
$$;

-- -----------------------------------------------------------------------------
-- Publications
-- -----------------------------------------------------------------------------

create table public.posts (
  id         uuid primary key default gen_random_uuid(),
  author_id  uuid not null references public.profiles (id) on delete cascade,
  body       text not null default '' check (char_length(body) <= 2000),
  created_at timestamptz not null default now(),
  edited_at  timestamptz,
  removed_at timestamptz   -- rempli lors d'un retrait par signalements
);

-- Fil chronologique : publications des auteurs de la tribu, les plus récentes d'abord.
create index posts_author_created_idx on public.posts (author_id, created_at desc);

create type public.media_kind as enum ('image', 'video');

create table public.post_media (
  id               uuid primary key default gen_random_uuid(),
  post_id          uuid not null references public.posts (id) on delete cascade,
  kind             public.media_kind not null,
  storage_path     text not null,
  position         smallint not null default 0 check (position between 0 and 9),
  width            integer,
  height           integer,
  duration_seconds numeric(6, 2),
  created_at       timestamptz not null default now(),
  unique (post_id, position)
);

-- Qui peut voir le contenu d'un auteur : lui-même et sa tribu.
create or replace function public.can_see_author(p_author uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() = p_author or public.is_linked(auth.uid(), p_author);
$$;

create or replace function public.can_see_post(p_post uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.posts p
    where p.id = p_post
      and p.removed_at is null
      and public.can_see_author(p.author_id)
  );
$$;

-- -----------------------------------------------------------------------------
-- Stories (« braises ») : visibles 24 h
-- -----------------------------------------------------------------------------

create table public.stories (
  id           uuid primary key default gen_random_uuid(),
  author_id    uuid not null references public.profiles (id) on delete cascade,
  kind         public.media_kind not null,
  storage_path text not null,
  caption      text not null default '' check (char_length(caption) <= 200),
  created_at   timestamptz not null default now(),
  expires_at   timestamptz not null,
  removed_at   timestamptz
);

create index stories_author_expires_idx on public.stories (author_id, expires_at desc);

create or replace function public.set_story_expiry()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.created_at := now();
  new.expires_at := now() + make_interval(hours => public.setting_int('story_lifetime_hours'));
  return new;
end;
$$;

create trigger stories_set_expiry
  before insert on public.stories
  for each row execute function public.set_story_expiry();

-- -----------------------------------------------------------------------------
-- Réactions (« laisser sa marque ») et commentaires
-- -----------------------------------------------------------------------------

create table public.reactions (
  post_id    uuid not null references public.posts (id) on delete cascade,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  emoji      text not null check (char_length(emoji) between 1 and 16),
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)   -- une marque par personne et par publication
);

create index reactions_user_idx on public.reactions (user_id, created_at desc);

create table public.comments (
  id         uuid primary key default gen_random_uuid(),
  post_id    uuid not null references public.posts (id) on delete cascade,
  author_id  uuid not null references public.profiles (id) on delete cascade,
  body       text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now(),
  edited_at  timestamptz,
  removed_at timestamptz
);

create index comments_post_idx on public.comments (post_id, created_at);
create index comments_author_idx on public.comments (author_id, created_at desc);

-- -----------------------------------------------------------------------------
-- Signalements : la tribu s'autogère
-- -----------------------------------------------------------------------------

create type public.report_target as enum ('post', 'comment', 'story');

create table public.reports (
  id          uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  target_type public.report_target not null,
  target_id   uuid not null,
  reason      text not null default '' check (char_length(reason) <= 500),
  created_at  timestamptz not null default now(),
  unique (reporter_id, target_type, target_id)
);

create index reports_target_idx on public.reports (target_type, target_id);

-- Signaler un contenu visible. Au seuil, le contenu est retiré automatiquement.
create or replace function public.report_content(
  p_target_type public.report_target,
  p_target_id uuid,
  p_reason text default ''
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
  v_visible boolean;
  v_count integer;
begin
  v_visible := case p_target_type
    when 'post' then public.can_see_post(p_target_id)
    when 'comment' then exists (
      select 1 from public.comments c
      where c.id = p_target_id and c.removed_at is null and public.can_see_post(c.post_id))
    when 'story' then exists (
      select 1 from public.stories s
      where s.id = p_target_id and s.removed_at is null and public.can_see_author(s.author_id))
  end;

  if v_me is null or not coalesce(v_visible, false) then
    raise exception 'content_not_found' using errcode = 'P0001';
  end if;

  insert into public.reports (reporter_id, target_type, target_id, reason)
  values (v_me, p_target_type, p_target_id, coalesce(p_reason, ''))
  on conflict do nothing;

  select count(*) into v_count
  from public.reports
  where target_type = p_target_type and target_id = p_target_id;

  if v_count >= public.setting_int('report_threshold') then
    case p_target_type
      when 'post' then
        update public.posts set removed_at = now() where id = p_target_id and removed_at is null;
      when 'comment' then
        update public.comments set removed_at = now() where id = p_target_id and removed_at is null;
      when 'story' then
        update public.stories set removed_at = now() where id = p_target_id and removed_at is null;
    end case;
  end if;
end;
$$;

-- -----------------------------------------------------------------------------
-- Santé de la tribu
-- Les membres avec qui on échange le moins (réactions et commentaires, dans
-- les deux sens) sur une période. Aucun chiffre n'est destiné à être affiché :
-- l'app s'en sert seulement pour l'ordre et pour la notification.
-- -----------------------------------------------------------------------------

create or replace function public.tribe_health(p_days integer default 90)
returns table (member_id uuid, interactions integer, linked_since timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  with me as (select auth.uid() as id),
  members as (
    select case when l.user_a = me.id then l.user_b else l.user_a end as member_id,
           l.created_at as linked_since
    from public.links l, me
    where l.user_a = me.id or l.user_b = me.id
  ),
  since as (select now() - make_interval(days => p_days) as t),
  events as (
    -- Mes marques et commentaires sur leurs publications
    select p.author_id as other from public.reactions r
      join public.posts p on p.id = r.post_id, me, since
      where r.user_id = me.id and r.created_at >= since.t
    union all
    select p.author_id from public.comments c
      join public.posts p on p.id = c.post_id, me, since
      where c.author_id = me.id and c.created_at >= since.t
    -- Leurs marques et commentaires sur mes publications
    union all
    select r.user_id from public.reactions r
      join public.posts p on p.id = r.post_id, me, since
      where p.author_id = me.id and r.created_at >= since.t
    union all
    select c.author_id from public.comments c
      join public.posts p on p.id = c.post_id, me, since
      where p.author_id = me.id and c.created_at >= since.t
  )
  select m.member_id,
         (select count(*)::integer from events e where e.other = m.member_id),
         m.linked_since
  from members m
  order by 2 asc, m.linked_since asc;
$$;

-- -----------------------------------------------------------------------------
-- Sécurité au niveau des lignes (RLS)
-- -----------------------------------------------------------------------------

alter table public.app_settings  enable row level security;
alter table public.profiles      enable row level security;
alter table public.blocks        enable row level security;
alter table public.links         enable row level security;
alter table public.link_requests enable row level security;
alter table public.posts         enable row level security;
alter table public.post_media    enable row level security;
alter table public.stories       enable row level security;
alter table public.reactions     enable row level security;
alter table public.comments      enable row level security;
alter table public.reports       enable row level security;

-- app_settings : lecture seule pour les utilisateurs connectés.
create policy "settings readable" on public.app_settings
  for select to authenticated using (true);

-- profiles : profil minimal visible pour trouver des gens, sauf en cas de blocage.
create policy "profiles readable unless blocked" on public.profiles
  for select to authenticated
  using (not public.is_blocked_between(auth.uid(), id));

create policy "profiles self update" on public.profiles
  for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- blocks : on ne voit que ses propres blocages. Écriture via block_user/unblock_user.
create policy "blocks own" on public.blocks
  for select to authenticated using (blocker_id = auth.uid());

-- links : on voit ses propres liens. Écriture via les fonctions.
create policy "links own" on public.links
  for select to authenticated
  using (auth.uid() in (user_a, user_b));

-- link_requests : on voit les demandes envoyées et reçues.
create policy "link requests involved" on public.link_requests
  for select to authenticated
  using (auth.uid() in (requester_id, addressee_id));

-- posts
create policy "posts readable by tribe" on public.posts
  for select to authenticated
  using (removed_at is null and public.can_see_author(author_id));

create policy "posts insert own" on public.posts
  for insert to authenticated
  with check (author_id = auth.uid() and removed_at is null);

create policy "posts update own" on public.posts
  for update to authenticated
  using (author_id = auth.uid() and removed_at is null)
  with check (author_id = auth.uid() and removed_at is null);

create policy "posts delete own" on public.posts
  for delete to authenticated
  using (author_id = auth.uid());

-- post_media : suit la publication.
create policy "post media readable" on public.post_media
  for select to authenticated
  using (public.can_see_post(post_id));

create policy "post media insert own" on public.post_media
  for insert to authenticated
  with check (exists (select 1 from public.posts p where p.id = post_id and p.author_id = auth.uid()));

create policy "post media delete own" on public.post_media
  for delete to authenticated
  using (exists (select 1 from public.posts p where p.id = post_id and p.author_id = auth.uid()));

-- stories
create policy "stories readable by tribe" on public.stories
  for select to authenticated
  using (removed_at is null and expires_at > now() and public.can_see_author(author_id));

create policy "stories insert own" on public.stories
  for insert to authenticated
  with check (author_id = auth.uid() and removed_at is null);

create policy "stories delete own" on public.stories
  for delete to authenticated
  using (author_id = auth.uid());

-- reactions : compteurs cachés. On voit ses propres marques, et l'auteur voit
-- celles laissées sur ses publications.
create policy "reactions own or on my posts" on public.reactions
  for select to authenticated
  using (
    user_id = auth.uid()
    or exists (select 1 from public.posts p where p.id = post_id and p.author_id = auth.uid())
  );

create policy "reactions insert own" on public.reactions
  for insert to authenticated
  with check (user_id = auth.uid() and public.can_see_post(post_id));

create policy "reactions update own" on public.reactions
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and public.can_see_post(post_id));

create policy "reactions delete own" on public.reactions
  for delete to authenticated
  using (user_id = auth.uid());

-- comments
create policy "comments readable with post" on public.comments
  for select to authenticated
  using (
    removed_at is null
    and public.can_see_post(post_id)
    and not public.is_blocked_between(auth.uid(), author_id)
  );

create policy "comments insert own" on public.comments
  for insert to authenticated
  with check (author_id = auth.uid() and removed_at is null and public.can_see_post(post_id));

create policy "comments update own" on public.comments
  for update to authenticated
  using (author_id = auth.uid() and removed_at is null)
  with check (author_id = auth.uid() and removed_at is null);

create policy "comments delete own or on my post" on public.comments
  for delete to authenticated
  using (
    author_id = auth.uid()
    or exists (select 1 from public.posts p where p.id = post_id and p.author_id = auth.uid())
  );

-- reports : on voit ses propres signalements. Écriture via report_content.
create policy "reports own" on public.reports
  for select to authenticated using (reporter_id = auth.uid());

-- -----------------------------------------------------------------------------
-- Droits : rien pour les visiteurs anonymes, fonctions réservées aux connectés.
-- -----------------------------------------------------------------------------

revoke all on all tables in schema public from anon;
revoke execute on all functions in schema public from anon, public;

grant execute on function
  public.send_link_request(uuid),
  public.respond_to_link_request(uuid, boolean),
  public.cancel_link_request(uuid),
  public.remove_link(uuid),
  public.block_user(uuid),
  public.unblock_user(uuid),
  public.report_content(public.report_target, uuid, text),
  public.tribe_health(integer),
  public.is_linked(uuid, uuid),
  public.link_count(uuid),
  public.can_see_author(uuid),
  public.can_see_post(uuid),
  public.is_blocked_between(uuid, uuid),
  public.setting_int(text)
to authenticated;

-- Écritures directes interdites sur les tables gérées par des fonctions.
revoke insert, update, delete on public.app_settings, public.links, public.link_requests,
  public.blocks, public.reports from authenticated;
revoke insert, delete on public.profiles from authenticated;
revoke update on public.profiles, public.posts, public.comments, public.stories, public.post_media
  from authenticated;

-- Seules les colonnes modifiables par l'utilisateur sont ouvertes en mise à jour.
grant update (username, display_name, bio, avatar_path) on public.profiles to authenticated;
grant update (body, edited_at) on public.posts to authenticated;
grant update (body, edited_at) on public.comments to authenticated;

-- Temps réel pour le fil et les demandes de lien.
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.posts, public.link_requests;
  end if;
end;
$$;
