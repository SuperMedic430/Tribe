-- =============================================================================
-- Tribe : stockage des médias
-- Trois compartiments privés. Chaque fichier est rangé sous le dossier de son
-- propriétaire : <user_id>/<fichier>.
--   * avatars : lisibles par tout utilisateur connecté (comme le profil) ;
--   * posts et stories : lisibles par le propriétaire et sa tribu seulement.
-- =============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('avatars', 'avatars', false, 5 * 1024 * 1024,
    array['image/jpeg', 'image/png', 'image/webp', 'image/heic']),
  ('posts', 'posts', false, 100 * 1024 * 1024,
    array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'video/mp4', 'video/quicktime']),
  ('stories', 'stories', false, 50 * 1024 * 1024,
    array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'video/mp4', 'video/quicktime'])
on conflict (id) do nothing;

-- Le premier dossier du chemin est l'identifiant du propriétaire.
create or replace function public.storage_owner(p_name text)
returns uuid
language sql
immutable
set search_path = ''
as $$
  select case
    when split_part(p_name, '/', 1) ~ '^[0-9a-f-]{36}$' then split_part(p_name, '/', 1)::uuid
  end;
$$;

grant execute on function public.storage_owner(text) to authenticated;

create policy "media read: avatars for signed-in users" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'avatars'
    and not public.is_blocked_between(auth.uid(), public.storage_owner(name))
  );

create policy "media read: posts and stories for the tribe" on storage.objects
  for select to authenticated
  using (
    bucket_id in ('posts', 'stories')
    and public.can_see_author(public.storage_owner(name))
  );

create policy "media write: own folder" on storage.objects
  for insert to authenticated
  with check (
    bucket_id in ('avatars', 'posts', 'stories')
    and public.storage_owner(name) = auth.uid()
  );

create policy "media update: own folder" on storage.objects
  for update to authenticated
  using (
    bucket_id in ('avatars', 'posts', 'stories')
    and public.storage_owner(name) = auth.uid()
  );

create policy "media delete: own folder" on storage.objects
  for delete to authenticated
  using (
    bucket_id in ('avatars', 'posts', 'stories')
    and public.storage_owner(name) = auth.uid()
  );
