-- =============================================================================
-- Tribe : publier (étape 4)
-- Une publication et ses médias sont créés d'un seul geste par create_post, qui
-- vérifie tout. L'écriture directe dans posts et post_media est fermée : sans
-- cela, une app modifiée pourrait créer une publication vide, dépasser 10 photos
-- ou 60 secondes de vidéo, ou pointer vers le fichier de quelqu'un d'autre.
-- =============================================================================

-- La durée d'une vidéo est aussi bornée dans la table (60 s, avec 1 s de marge
-- pour l'arrondi des appareils).
alter table public.post_media
  add constraint post_media_duration_max
  check (duration_seconds is null or (duration_seconds > 0 and duration_seconds <= 61));

alter table public.post_media
  add constraint post_media_dimensions
  check ((width is null or width between 1 and 20000) and (height is null or height between 1 and 20000));

-- Mes publications et celles d'un profil, les plus récentes d'abord.
create index if not exists post_media_post_idx on public.post_media (post_id, position);

-- -----------------------------------------------------------------------------
-- create_post
--   p_id    : identifiant choisi par l'app. Les fichiers sont déjà rangés sous
--             posts/<moi>/<p_id>/. Rappeler la fonction avec le même identifiant
--             (après une coupure de réseau) rend la publication déjà créée.
--   p_body  : le texte (2000 caractères au plus), facultatif s'il y a un média.
--   p_media : liste ordonnée [{ "kind", "path", "width", "height", "duration" }].
--             Soit 1 à 10 images, soit une seule vidéo de 60 secondes au plus.
-- -----------------------------------------------------------------------------
create or replace function public.create_post(p_id uuid, p_body text, p_media jsonb default '[]'::jsonb)
returns public.posts
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
  v_body text := btrim(coalesce(p_body, ''));
  v_media jsonb := coalesce(p_media, '[]'::jsonb);
  v_count integer;
  v_videos integer;
  v_item jsonb;
  v_position integer := 0;
  v_kind text;
  v_path text;
  v_duration numeric;
  v_post public.posts;
begin
  if v_me is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;
  if p_id is null then
    raise exception 'post_invalid' using errcode = '22023';
  end if;
  if not exists (select 1 from public.profiles p where p.id = v_me and p.onboarded_at is not null) then
    raise exception 'profile_incomplete' using errcode = '42501';
  end if;

  -- Deuxième appel avec le même identifiant : on rend ce qui existe déjà.
  select * into v_post from public.posts where id = p_id;
  if found then
    if v_post.author_id <> v_me then
      raise exception 'post_invalid' using errcode = '22023';
    end if;
    return v_post;
  end if;

  if char_length(v_body) > 2000 then
    raise exception 'post_too_long' using errcode = '22001';
  end if;
  if jsonb_typeof(v_media) <> 'array' then
    raise exception 'media_invalid' using errcode = '22023';
  end if;

  v_count := jsonb_array_length(v_media);
  if v_count = 0 and v_body = '' then
    raise exception 'post_empty' using errcode = '22023';
  end if;
  if v_count > 10 then
    raise exception 'too_many_media' using errcode = '22023';
  end if;

  select count(*) into v_videos
  from jsonb_array_elements(v_media) m where m ->> 'kind' = 'video';
  if v_videos > 0 and v_count > 1 then
    raise exception 'media_invalid' using errcode = '22023';
  end if;

  insert into public.posts (id, author_id, body) values (p_id, v_me, v_body)
  returning * into v_post;

  for v_item in select * from jsonb_array_elements(v_media) loop
    if jsonb_typeof(v_item) <> 'object' then
      raise exception 'media_invalid' using errcode = '22023';
    end if;
    v_kind := v_item ->> 'kind';
    v_path := v_item ->> 'path';
    if v_kind is null or v_kind not in ('image', 'video') or v_path is null then
      raise exception 'media_invalid' using errcode = '22023';
    end if;

    -- Le fichier doit être dans MON dossier, sous CETTE publication, avec un nom simple.
    if v_path !~ ('^' || v_me::text || '/' || p_id::text || '/[0-9]\.(jpg|mp4|mov)$')
       or (v_kind = 'image' and v_path !~ '\.jpg$')
       or (v_kind = 'video' and v_path !~ '\.(mp4|mov)$') then
      raise exception 'media_invalid' using errcode = '22023';
    end if;
    -- Et il doit avoir été réellement envoyé.
    if not exists (select 1 from storage.objects o where o.bucket_id = 'posts' and o.name = v_path) then
      raise exception 'media_missing' using errcode = '22023';
    end if;

    v_duration := null;
    if v_kind = 'video' then
      begin
        v_duration := round((v_item ->> 'duration')::numeric, 2);
      exception when others then
        raise exception 'media_invalid' using errcode = '22023';
      end;
      if v_duration is null or v_duration <= 0 then
        raise exception 'media_invalid' using errcode = '22023';
      end if;
      if v_duration > 61 then
        raise exception 'video_too_long' using errcode = '22023';
      end if;
    end if;

    begin
      insert into public.post_media (post_id, kind, storage_path, position, width, height, duration_seconds)
      values (
        p_id,
        v_kind::public.media_kind,
        v_path,
        v_position,
        nullif(v_item ->> 'width', '')::integer,
        nullif(v_item ->> 'height', '')::integer,
        v_duration
      );
    exception
      when invalid_text_representation or numeric_value_out_of_range or check_violation or unique_violation then
        raise exception 'media_invalid' using errcode = '22023';
    end;
    v_position := v_position + 1;
  end loop;

  return v_post;
end;
$$;

revoke execute on function public.create_post(uuid, text, jsonb) from public, anon;
grant execute on function public.create_post(uuid, text, jsonb) to authenticated;

-- On ne crée plus rien directement dans ces tables.
drop policy "posts insert own" on public.posts;
drop policy "post media insert own" on public.post_media;
drop policy "post media delete own" on public.post_media;
revoke insert on public.posts from authenticated;
revoke insert, delete on public.post_media from authenticated;

-- Un même chemin ne sert qu'à une publication.
create unique index if not exists post_media_storage_path_key on public.post_media (storage_path);
