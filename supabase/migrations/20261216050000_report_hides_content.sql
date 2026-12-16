-- Étape 8 : signaler.
--   * Un contenu que j'ai signalé disparaît pour moi tout de suite (publication ou commentaire),
--     sans attendre le seuil de retrait automatique.
--   * On ne peut pas signaler son propre contenu (on le supprime).
-- Le reste existe déjà : table reports, report_content, retrait automatique au seuil.

create or replace function public.reported_by_me(p_target_type public.report_target, p_target_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.reports r
    where r.reporter_id = auth.uid()
      and r.target_type = p_target_type
      and r.target_id = p_target_id
  );
$$;

revoke execute on function public.reported_by_me(public.report_target, uuid) from anon, public;
grant execute on function public.reported_by_me(public.report_target, uuid) to authenticated;

-- Règles « restrictives » : elles s'ajoutent à toutes les règles de lecture existantes.
create policy "posts hidden once reported by me" on public.posts
  as restrictive for select to authenticated
  using (not public.reported_by_me('post', id));

create policy "comments hidden once reported by me" on public.comments
  as restrictive for select to authenticated
  using (not public.reported_by_me('comment', id));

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
  v_author uuid;
  v_visible boolean;
  v_count integer;
begin
  if v_me is null then
    raise exception 'content_not_found' using errcode = 'P0001';
  end if;

  -- Signaler deux fois ne change rien (et le contenu m'est déjà caché).
  if public.reported_by_me(p_target_type, p_target_id) then
    return;
  end if;

  if p_target_type = 'post' then
    select p.author_id, public.can_see_post(p.id) into v_author, v_visible
    from public.posts p where p.id = p_target_id;
  else
    select c.author_id,
           c.removed_at is null
             and public.can_see_post(c.post_id)
             and not public.is_blocked_between(v_me, c.author_id)
      into v_author, v_visible
    from public.comments c where c.id = p_target_id;
  end if;

  if not coalesce(v_visible, false) then
    raise exception 'content_not_found' using errcode = 'P0001';
  end if;
  if v_author = v_me then
    raise exception 'cannot_report_own' using errcode = 'P0001';
  end if;

  insert into public.reports (reporter_id, target_type, target_id, reason)
  values (v_me, p_target_type, p_target_id, left(coalesce(p_reason, ''), 500))
  on conflict do nothing;

  select count(*) into v_count
  from public.reports
  where target_type = p_target_type and target_id = p_target_id;

  if v_count >= public.setting_int('report_threshold') then
    if p_target_type = 'post' then
      update public.posts set removed_at = now() where id = p_target_id and removed_at is null;
    else
      update public.comments set removed_at = now() where id = p_target_id and removed_at is null;
    end if;
  end if;
end;
$$;

revoke execute on function public.report_content(public.report_target, uuid, text) from anon, public;
grant execute on function public.report_content(public.report_target, uuid, text) to authenticated;
