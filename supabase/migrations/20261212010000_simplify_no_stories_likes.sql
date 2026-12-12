-- =============================================================================
-- Tribe : produit simplifié (décision de JC, 2026-12-12)
--   * plus de stories : publications photo, vidéo ou texte seulement ;
--   * les réactions emoji deviennent un simple « J'aime ».
-- La base était vide au moment de ce changement.
-- =============================================================================

-- Stories : politiques de stockage, compartiment, table, déclencheur, réglage.
drop policy if exists "media read: posts and stories for the tribe" on storage.objects;
drop policy if exists "media write: own folder" on storage.objects;
drop policy if exists "media update: own folder" on storage.objects;
drop policy if exists "media delete: own folder" on storage.objects;

create policy "media read: posts for the tribe" on storage.objects
  for select to authenticated
  using (bucket_id = 'posts' and public.can_see_author(public.storage_owner(name)));

create policy "media write: own folder" on storage.objects
  for insert to authenticated
  with check (bucket_id in ('avatars', 'posts') and public.storage_owner(name) = auth.uid());

create policy "media update: own folder" on storage.objects
  for update to authenticated
  using (bucket_id in ('avatars', 'posts') and public.storage_owner(name) = auth.uid());

create policy "media delete: own folder" on storage.objects
  for delete to authenticated
  using (bucket_id in ('avatars', 'posts') and public.storage_owner(name) = auth.uid());

-- Le compartiment « stories » ne peut pas être supprimé en SQL (Supabase l'interdit) :
-- il reste vide et plus aucune politique ne permet d'y lire ou d'y écrire.
-- On peut le supprimer à la main dans Storage, dans le tableau de bord.

drop table public.stories;
drop function public.set_story_expiry();
delete from public.app_settings where key = 'story_lifetime_hours';

-- Signalements : seulement publications et commentaires.
delete from public.reports where target_type = 'story';
alter table public.reports alter column target_type type text;
drop function public.report_content(public.report_target, uuid, text);
drop type public.report_target;
create type public.report_target as enum ('post', 'comment');
alter table public.reports
  alter column target_type type public.report_target using target_type::public.report_target;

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
    end case;
  end if;
end;
$$;

revoke execute on function public.report_content(public.report_target, uuid, text) from anon, public;
grant execute on function public.report_content(public.report_target, uuid, text) to authenticated;

-- Réactions -> J'aime : une ligne par personne et par publication, sans emoji.
drop function public.tribe_health(integer);
drop table public.reactions;

create table public.likes (
  post_id    uuid not null references public.posts (id) on delete cascade,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create index likes_user_idx on public.likes (user_id, created_at desc);

alter table public.likes enable row level security;

-- Compteurs cachés : on voit ses propres J'aime, et l'auteur voit ceux reçus.
create policy "likes own or on my posts" on public.likes
  for select to authenticated
  using (
    user_id = auth.uid()
    or exists (select 1 from public.posts p where p.id = post_id and p.author_id = auth.uid())
  );

create policy "likes insert own" on public.likes
  for insert to authenticated
  with check (user_id = auth.uid() and public.can_see_post(post_id));

create policy "likes delete own" on public.likes
  for delete to authenticated
  using (user_id = auth.uid());

revoke all on public.likes from anon;
revoke update on public.likes from authenticated;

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
    select p.author_id as other from public.likes k
      join public.posts p on p.id = k.post_id, me, since
      where k.user_id = me.id and k.created_at >= since.t
    union all
    select p.author_id from public.comments c
      join public.posts p on p.id = c.post_id, me, since
      where c.author_id = me.id and c.created_at >= since.t
    union all
    select k.user_id from public.likes k
      join public.posts p on p.id = k.post_id, me, since
      where p.author_id = me.id and k.created_at >= since.t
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

revoke execute on function public.tribe_health(integer) from anon, public;
grant execute on function public.tribe_health(integer) to authenticated;
