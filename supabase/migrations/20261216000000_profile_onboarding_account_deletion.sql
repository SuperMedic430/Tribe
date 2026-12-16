-- =============================================================================
-- Tribe : création du profil et suppression du compte (étape 2)
--   * onboarded_at : le profil est « créé » quand la personne a choisi son nom
--     d'utilisateur. Avant, elle n'a qu'un nom provisoire (user_…).
--   * noms d'utilisateur : toujours en minuscules, noms réservés refusés
--     (pour que personne ne se fasse passer pour l'équipe).
--   * la photo de profil doit être dans le dossier de son propriétaire.
--   * delete_account() : chacun peut supprimer son compte et tout son contenu.
-- =============================================================================

alter table public.profiles
  add column onboarded_at timestamptz;

comment on column public.profiles.onboarded_at is
  'Moment où la personne a choisi son nom d''utilisateur. NULL : profil provisoire, pas encore visible dans la recherche.';

-- Les profils créés avant cette migration avec un vrai nom d'utilisateur sont déjà complets.
update public.profiles
   set onboarded_at = created_at
 where username::text !~ '^user_[0-9a-f]{12}$';

-- La photo de profil ne peut pointer que vers le dossier de son propriétaire.
alter table public.profiles
  add constraint profiles_avatar_in_own_folder
  check (avatar_path is null or avatar_path like id::text || '/%');

-- -----------------------------------------------------------------------------
-- Noms d'utilisateur : minuscules et noms réservés
-- -----------------------------------------------------------------------------

create or replace function public.is_reserved_username(p_username text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select lower(p_username) = any (array[
    'admin', 'administrateur', 'administrator', 'aide', 'anonymous', 'anonyme', 'api',
    'contact', 'equipe', 'help', 'info', 'moderateur', 'moderation', 'moderator',
    'null', 'officiel', 'official', 'root', 'securite', 'security', 'staff', 'support',
    'system', 'systeme', 'team', 'tribe', 'tribu', 'undefined'
  ]);
$$;

create or replace function public.normalize_username()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.username := lower(new.username::text);
  if tg_op = 'INSERT' or new.username is distinct from old.username then
    if public.is_reserved_username(new.username::text) then
      raise exception 'username_reserved' using errcode = 'P0001';
    end if;
    -- Le préfixe « user_ » est celui des noms provisoires : on ne peut pas le choisir.
    if tg_op = 'UPDATE' and new.username::text like 'user\_%' then
      raise exception 'username_reserved' using errcode = 'P0001';
    end if;
  end if;
  return new;
end;
$$;

create trigger profiles_normalize_username
  before insert or update of username on public.profiles
  for each row execute function public.normalize_username();

-- -----------------------------------------------------------------------------
-- complete_profile : choisir son nom d'utilisateur et son nom affiché
-- -----------------------------------------------------------------------------

create or replace function public.complete_profile(p_username text, p_display_name text)
returns public.profiles
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me       uuid := auth.uid();
  v_username text := lower(btrim(coalesce(p_username, '')));
  v_name     text := btrim(coalesce(p_display_name, ''));
  v_profile  public.profiles;
begin
  if v_me is null then
    raise exception 'not_authenticated' using errcode = 'P0001';
  end if;
  if v_username !~ '^[a-z0-9_.]{3,30}$' then
    raise exception 'username_invalid' using errcode = 'P0001';
  end if;
  if char_length(v_name) < 1 or char_length(v_name) > 60 then
    raise exception 'display_name_invalid' using errcode = 'P0001';
  end if;

  begin
    update public.profiles
       set username     = v_username,
           display_name = v_name,
           onboarded_at = coalesce(onboarded_at, now())
     where id = v_me
     returning * into v_profile;
  exception when unique_violation then
    raise exception 'username_taken' using errcode = 'P0001';
  end;

  if v_profile.id is null then
    raise exception 'profile_not_found' using errcode = 'P0001';
  end if;
  return v_profile;
end;
$$;

-- Vérifier un nom avant de l'envoyer, sans révéler qui le porte.
create or replace function public.is_username_available(p_username text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select lower(btrim(p_username)) ~ '^[a-z0-9_.]{3,30}$'
     and lower(btrim(p_username)) not like 'user\_%'
     and not public.is_reserved_username(btrim(p_username))
     and not exists (
       select 1 from public.profiles
        where username = lower(btrim(p_username))::extensions.citext
          and id <> auth.uid()
     );
$$;

-- -----------------------------------------------------------------------------
-- delete_account : supprimer son compte
-- Efface l'utilisateur ; son profil, ses liens, ses publications, ses J'aime,
-- ses commentaires et ses signalements partent avec lui (suppression en cascade).
-- Les fichiers (photos, vidéos) sont effacés par l'app juste avant, avec les
-- droits de la personne : Supabase interdit de supprimer des fichiers en SQL.
-- -----------------------------------------------------------------------------

create or replace function public.delete_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
begin
  if v_me is null then
    raise exception 'not_authenticated' using errcode = 'P0001';
  end if;
  delete from auth.users where id = v_me;
end;
$$;

-- -----------------------------------------------------------------------------
-- Droits
-- -----------------------------------------------------------------------------

revoke execute on function
  public.is_reserved_username(text),
  public.normalize_username(),
  public.complete_profile(text, text),
  public.is_username_available(text),
  public.delete_account()
from anon, public;

grant execute on function
  public.complete_profile(text, text),
  public.is_username_available(text),
  public.delete_account()
to authenticated;

-- Un profil provisoire (pas encore créé) n'apparaît pas aux autres.
drop policy "profiles readable unless blocked" on public.profiles;
create policy "profiles readable unless blocked" on public.profiles
  for select to authenticated
  using (
    id = auth.uid()
    or (onboarded_at is not null and not public.is_blocked_between(auth.uid(), id))
  );
