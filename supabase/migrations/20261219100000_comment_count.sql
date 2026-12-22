-- =============================================================================
-- Tribe : le nombre de commentaires sous chaque publication
-- 19 déc. : on veut voir, sans ouvrir le panneau, qu'une publication a des
-- commentaires et combien. list_posts rend donc aussi comment_count : les
-- commentaires que JE peux lire (la fonction reste security invoker, les
-- règles de lecture et les blocages s'appliquent au compte). Toujours aucun
-- compteur de J'aime. La colonne est ajoutée à la fin et has_comments reste :
-- les versions de l'app déjà installées continuent de marcher.
-- =============================================================================

-- Le type de retour change : il faut retirer l'ancienne fonction d'abord.
drop function if exists public.list_posts(uuid, uuid, timestamptz, uuid, integer);

create or replace function public.list_posts(
  p_author uuid default null,
  p_post uuid default null,
  p_before timestamptz default null,
  p_before_id uuid default null,
  p_limit integer default 20
)
returns table (
  id uuid,
  author_id uuid,
  body text,
  created_at timestamptz,
  author_username text,
  author_display_name text,
  author_avatar_path text,
  liked_by_me boolean,
  has_comments boolean,
  media jsonb,
  comment_count integer
)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    p.id,
    p.author_id,
    p.body,
    p.created_at,
    a.username::text,
    a.display_name,
    a.avatar_path,
    exists (
      select 1 from public.likes l
      where l.post_id = p.id and l.user_id = (select auth.uid())
    ),
    exists (select 1 from public.comments c where c.post_id = p.id),
    coalesce(
      (
        select jsonb_agg(
          jsonb_build_object(
            'id', m.id,
            'kind', m.kind,
            'path', m.storage_path,
            'width', m.width,
            'height', m.height,
            'duration', m.duration_seconds
          )
          order by m.position
        )
        from public.post_media m
        where m.post_id = p.id
      ),
      '[]'::jsonb
    ),
    (select count(*)::integer from public.comments c where c.post_id = p.id)
  from public.posts p
  join public.profiles a on a.id = p.author_id
  where p.removed_at is null
    and (p_post is null or p.id = p_post)
    and (
      case
        when p_author is not null then p.author_id = p_author
        when p_post is not null then true
        -- Le fil : mes publications et celles de ma tribu.
        else p.author_id = (select auth.uid())
          or p.author_id in (
            select case when l.user_a = (select auth.uid()) then l.user_b else l.user_a end
            from public.links l
            where (select auth.uid()) in (l.user_a, l.user_b)
          )
      end
    )
    and (
      p_before is null
      or (p.created_at, p.id) < (p_before, coalesce(p_before_id, 'ffffffff-ffff-ffff-ffff-ffffffffffff'::uuid))
    )
  order by p.created_at desc, p.id desc
  limit least(greatest(coalesce(p_limit, 20), 1), 50);
$$;

revoke execute on function public.list_posts(uuid, uuid, timestamptz, uuid, integer) from public, anon;
grant execute on function public.list_posts(uuid, uuid, timestamptz, uuid, integer) to authenticated;
