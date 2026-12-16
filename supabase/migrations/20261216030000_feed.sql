-- =============================================================================
-- Tribe : le fil (étape 5)
-- list_posts sert le fil d'accueil, les publications d'un profil et une
-- publication seule. Elle s'exécute avec les droits de la personne : les règles
-- de lecture (ma tribu seulement, rien des personnes bloquées) s'appliquent.
-- Aucun compteur n'est rendu : on sait si J'AI aimé et s'il y a des
-- commentaires, jamais combien de J'aime une publication a reçus.
-- =============================================================================

-- Un commentaire fait seulement d'espaces n'est pas un commentaire.
alter table public.comments
  add constraint comments_body_not_blank check (btrim(body) <> '');

-- Pagination du fil : de la plus récente à la plus ancienne, sans doublon ni trou.
create index if not exists posts_created_idx on public.posts (created_at desc, id desc);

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
  media jsonb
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
    )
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
