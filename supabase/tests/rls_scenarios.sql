\set ON_ERROR_STOP 1
-- Scénarios de sécurité de Tribe (liens, limite, RLS, signalements, blocage, stockage).
-- À lancer sur une base LOCALE seulement : supabase start, puis
--   psql "$(supabase status -o env | grep DB_URL | cut -d= -f2- | tr -d '"')" -f supabase/tests/rls_scenarios.sql
-- Tout est annulé à la fin (rollback).
begin;

insert into auth.users (id, raw_user_meta_data) values
 ('00000000-0000-0000-0000-00000000000a','{"username":"alice"}'),
 ('00000000-0000-0000-0000-00000000000b','{"username":"bob"}'),
 ('00000000-0000-0000-0000-00000000000c','{"username":"carol"}'),
 ('00000000-0000-0000-0000-00000000000d','{"username":"dan"}');
update public.app_settings set value='2' where key='max_links';
update public.app_settings set value='2' where key='report_threshold';
create function pg_temp.as_user(u text) returns void language sql as $$ select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000'||u, false) $$;
create function pg_temp.expect_error(sql text, msg text) returns void language plpgsql as $$
begin execute sql; raise exception 'ATTENDU erreur % pour: %', msg, sql;
exception when others then if sqlerrm not like '%'||msg||'%' then raise exception 'mauvaise erreur: % (attendu %)', sqlerrm, msg; end if; end $$;
grant execute on all functions in schema pg_temp to authenticated;
set role authenticated;
select pg_temp.as_user('a');
select count(*) as profiles_visibles from profiles;
-- a -> b, b accepte
select status from send_link_request('00000000-0000-0000-0000-00000000000b');
select pg_temp.expect_error($$select send_link_request('00000000-0000-0000-0000-00000000000b')$$,'request_already_pending');
select pg_temp.as_user('b');
select status from respond_to_link_request((select id from link_requests where status='pending' limit 1), true);
-- a -> c, c -> a auto-accept
select pg_temp.as_user('a'); select status from send_link_request('00000000-0000-0000-0000-00000000000c');
select pg_temp.as_user('c'); select status from send_link_request('00000000-0000-0000-0000-00000000000a');
select pg_temp.as_user('a'); select link_count(auth.uid()) as a_links;
-- a est plein (max 2)
select pg_temp.expect_error($$select send_link_request('00000000-0000-0000-0000-00000000000d')$$,'tribe_full');
-- d -> a : a ne peut pas accepter
select pg_temp.as_user('d'); select status from send_link_request('00000000-0000-0000-0000-00000000000a');
select pg_temp.as_user('a');
select pg_temp.expect_error($$select respond_to_link_request((select id from link_requests where status='pending' limit 1), true)$$,'tribe_full');
-- écriture directe interdite
select pg_temp.expect_error($$insert into links values ('00000000-0000-0000-0000-00000000000a','00000000-0000-0000-0000-00000000000d')$$,'permission denied');
-- publications
insert into posts (author_id, body) values (auth.uid(), 'Bonjour la tribu');
select pg_temp.expect_error($$insert into posts (author_id, body) values ('00000000-0000-0000-0000-00000000000b', 'usurpation')$$,'row-level security');
select pg_temp.as_user('b'); select count(*) as b_voit_post_de_a from posts;
insert into reactions (post_id, user_id, emoji) select id, auth.uid(), '🔥' from posts;
insert into comments (post_id, author_id, body) select id, auth.uid(), 'Salut !' from posts;
select pg_temp.as_user('d'); select count(*) as d_voit_post_de_a_doit_etre_0 from posts;
select pg_temp.as_user('c'); select count(*) as c_voit_reactions_de_b_doit_etre_0 from reactions;
select pg_temp.as_user('a'); select count(*) as a_voit_marques_recues from reactions;
-- colonne protégée
select pg_temp.expect_error($$update posts set removed_at = null$$,'permission denied');
update posts set body = 'modifié', edited_at = now();
-- santé
select pg_temp.as_user('a'); select username, interactions from tribe_health() h join profiles p on p.id=h.member_id;
-- signalements : seuil 2
select pg_temp.as_user('b'); select report_content('post', (select id from posts limit 1), 'test');
select pg_temp.as_user('c'); select report_content('post', (select id from posts limit 1), 'test');
select pg_temp.as_user('a'); select count(*) as posts_apres_retrait_doit_etre_0 from posts;
-- stories
insert into stories (author_id, kind, storage_path) values (auth.uid(), 'image', 'x/y.jpg');
select pg_temp.as_user('b'); select count(*) as b_voit_story from stories;
-- blocage
select pg_temp.as_user('a'); select block_user('00000000-0000-0000-0000-00000000000b');
select link_count(auth.uid()) as a_links_apres_blocage;
select pg_temp.as_user('b'); select count(*) as b_voit_profil_a_doit_etre_0 from profiles where username='alice';
select pg_temp.expect_error($$select send_link_request('00000000-0000-0000-0000-00000000000a')$$,'user_not_found');
-- stockage
select pg_temp.as_user('a');
insert into storage.objects (bucket_id, name) values ('posts', '00000000-0000-0000-0000-00000000000a/p.jpg');
select pg_temp.expect_error($$insert into storage.objects (bucket_id, name) values ('posts', '00000000-0000-0000-0000-00000000000c/p.jpg')$$,'row-level security');
select pg_temp.as_user('c'); select count(*) as c_voit_media_a from storage.objects;
select pg_temp.as_user('d'); select count(*) as d_voit_media_a_doit_etre_0 from storage.objects;
reset role;
set role anon;
select pg_temp.expect_error($$select * from posts$$,'permission denied');
select 'TOUS LES TESTS PASSENT' as resultat;
rollback;
