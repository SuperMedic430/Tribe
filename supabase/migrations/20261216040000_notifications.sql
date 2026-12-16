-- =============================================================================
-- Tribe : notifications (étape 6)
-- Une notification naît toute seule, par déclencheur, quand quelqu'un :
--   * me demande un lien            (link_request)
--   * accepte ma demande            (link_accepted)
--   * aime ma publication           (like)
--   * commente ma publication       (comment)
-- Personne n'écrit directement dans la table : on ne peut ni en inventer, ni
-- lire celles des autres. Aucune notification ne porte de compteur.
-- =============================================================================

create type public.notification_kind as enum ('link_request', 'link_accepted', 'like', 'comment');

create table public.notifications (
  id           uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.profiles (id) on delete cascade,
  actor_id     uuid not null references public.profiles (id) on delete cascade,
  kind         public.notification_kind not null,
  -- Ce dont on parle. Quand il disparaît, la notification part avec lui.
  post_id      uuid references public.posts (id) on delete cascade,
  comment_id   uuid references public.comments (id) on delete cascade,
  request_id   uuid references public.link_requests (id) on delete cascade,
  created_at   timestamptz not null default now(),
  read_at      timestamptz,
  check (recipient_id <> actor_id)
);

create index notifications_recipient_idx on public.notifications (recipient_id, created_at desc);
create index notifications_unread_idx on public.notifications (recipient_id) where read_at is null;
create index notifications_actor_idx on public.notifications (actor_id);
create index notifications_post_idx on public.notifications (post_id);
create index notifications_comment_idx on public.notifications (comment_id);
create index notifications_request_idx on public.notifications (request_id);
-- Aimer, retirer, aimer de nouveau : une seule notification par personne et par publication.
create unique index notifications_like_once
  on public.notifications (recipient_id, actor_id, post_id) where kind = 'like';

alter table public.notifications enable row level security;

-- Je ne lis que mes notifications, et rien qui vienne d'une personne bloquée.
create policy "notifications own" on public.notifications
  for select to authenticated
  using (recipient_id = (select auth.uid()) and not public.is_blocked_between((select auth.uid()), actor_id));

revoke all on public.notifications from anon, authenticated;
grant select on public.notifications to authenticated;

-- -----------------------------------------------------------------------------
-- Déclencheurs
-- -----------------------------------------------------------------------------

create or replace function public.notify_link_request()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    if new.status = 'pending' then
      insert into public.notifications (recipient_id, actor_id, kind, request_id)
      values (new.addressee_id, new.requester_id, 'link_request', new.id);
    end if;
    return new;
  end if;

  -- La demande a reçu sa réponse (ou a été annulée) : elle n'est plus à traiter.
  if old.status = 'pending' and new.status <> 'pending' then
    delete from public.notifications where request_id = new.id and kind = 'link_request';
    if new.status = 'accepted' then
      insert into public.notifications (recipient_id, actor_id, kind, request_id)
      values (new.requester_id, new.addressee_id, 'link_accepted', new.id);
    end if;
  end if;
  return new;
end;
$$;

create trigger link_requests_notify
  after insert or update of status on public.link_requests
  for each row execute function public.notify_link_request();

create or replace function public.notify_like()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_author uuid;
begin
  if tg_op = 'DELETE' then
    delete from public.notifications
    where kind = 'like' and post_id = old.post_id and actor_id = old.user_id;
    return old;
  end if;

  select p.author_id into v_author from public.posts p where p.id = new.post_id;
  if v_author is not null and v_author <> new.user_id then
    insert into public.notifications (recipient_id, actor_id, kind, post_id)
    values (v_author, new.user_id, 'like', new.post_id)
    on conflict do nothing;
  end if;
  return new;
end;
$$;

create trigger likes_notify
  after insert or delete on public.likes
  for each row execute function public.notify_like();

create or replace function public.notify_comment()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_author uuid;
begin
  select p.author_id into v_author from public.posts p where p.id = new.post_id;
  if v_author is not null and v_author <> new.author_id then
    insert into public.notifications (recipient_id, actor_id, kind, post_id, comment_id)
    values (v_author, new.author_id, 'comment', new.post_id, new.id);
  end if;
  return new;
end;
$$;

create trigger comments_notify
  after insert on public.comments
  for each row execute function public.notify_comment();

-- Ces fonctions ne servent qu'aux déclencheurs.
revoke execute on function public.notify_link_request() from public, anon, authenticated;
revoke execute on function public.notify_like() from public, anon, authenticated;
revoke execute on function public.notify_comment() from public, anon, authenticated;

-- -----------------------------------------------------------------------------
-- Marquer mes notifications comme lues
-- -----------------------------------------------------------------------------
create or replace function public.mark_notifications_read()
returns void
language sql
security definer
set search_path = ''
as $$
  update public.notifications
  set read_at = now()
  where recipient_id = (select auth.uid()) and read_at is null;
$$;

revoke execute on function public.mark_notifications_read() from public, anon;
grant execute on function public.mark_notifications_read() to authenticated;

-- Un commentaire retiré par signalements ne laisse pas de notification.
create or replace function public.clear_notifications_of_removed()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.removed_at is not null and old.removed_at is null then
    if tg_table_name = 'posts' then
      delete from public.notifications where post_id = new.id;
    else
      delete from public.notifications where comment_id = new.id;
    end if;
  end if;
  return new;
end;
$$;

create trigger posts_clear_notifications
  after update of removed_at on public.posts
  for each row execute function public.clear_notifications_of_removed();
create trigger comments_clear_notifications
  after update of removed_at on public.comments
  for each row execute function public.clear_notifications_of_removed();

revoke execute on function public.clear_notifications_of_removed() from public, anon, authenticated;
