-- Image de fond du profil (Mon profil, version « paroi ») : la personne choisit une photo
-- qui s'affiche en haut de son profil. Rangée comme la photo de profil, dans le compartiment
-- « avatars » (lisible par les personnes connectées), sous <son id>/cover-….jpg.

alter table public.profiles add column cover_path text;

comment on column public.profiles.cover_path is
  'Image de fond du profil, dans le compartiment avatars. NULL : fond uni.';

-- Comme la photo de profil : seulement dans le dossier de son propriétaire.
alter table public.profiles
  add constraint profiles_cover_in_own_folder
  check (cover_path is null or cover_path like id::text || '/%');

grant update (cover_path) on public.profiles to authenticated;
