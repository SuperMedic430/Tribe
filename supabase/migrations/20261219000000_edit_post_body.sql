-- =============================================================================
-- Tribe : modifier le texte de sa publication
-- L'auteur pouvait déjà modifier body (règle « posts update own »). On s'assure
-- ici qu'une modification ne laisse jamais une publication vide : une
-- publication sans photo ni vidéo doit garder un texte. Le texte est nettoyé
-- comme à la création, et la date de modification est posée par la base.
-- =============================================================================

create or replace function public.posts_guard_body_edit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.body is distinct from old.body then
    new.body := btrim(coalesce(new.body, ''));
    if new.body = '' and not exists (select 1 from public.post_media m where m.post_id = new.id) then
      raise exception 'post_empty' using errcode = '22023';
    end if;
    new.edited_at := now();
  end if;
  return new;
end;
$$;

revoke execute on function public.posts_guard_body_edit() from public, anon, authenticated;

create trigger posts_guard_body_edit
  before update of body on public.posts
  for each row execute function public.posts_guard_body_edit();
