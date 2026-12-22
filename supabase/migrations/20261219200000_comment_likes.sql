-- =============================================================================
-- Tribe : aimer un commentaire
-- 19 déc. : on veut pouvoir aimer les commentaires sous une publication.
-- Comme pour les publications, aucun compteur : on voit son propre J'aime, et
-- l'auteur du commentaire voit qui l'a aimé. Une nouvelle table seulement :
-- les versions de l'app déjà installées ne sont pas touchées.
-- =============================================================================

create table public.comment_likes (
  comment_id uuid not null references public.comments (id) on delete cascade,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (comment_id, user_id)
);

create index comment_likes_user_idx on public.comment_likes (user_id, created_at desc);

alter table public.comment_likes enable row level security;

-- Je vois mes J'aime, et ceux reçus par mes commentaires (sauf d'une personne bloquée).
create policy "comment likes own or on my comments" on public.comment_likes
  for select to authenticated
  using (
    user_id = (select auth.uid())
    or (
      exists (
        select 1 from public.comments c
        where c.id = comment_id and c.author_id = (select auth.uid())
      )
      and not public.is_blocked_between((select auth.uid()), user_id)
    )
  );

-- On n'aime que les commentaires qu'on peut lire (la lecture des commentaires
-- applique déjà la visibilité de la publication, les retraits et les blocages).
create policy "comment likes insert own" on public.comment_likes
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.comments c where c.id = comment_id)
  );

create policy "comment likes delete own" on public.comment_likes
  for delete to authenticated
  using (user_id = (select auth.uid()));

revoke all on public.comment_likes from anon;
revoke update on public.comment_likes from authenticated;
