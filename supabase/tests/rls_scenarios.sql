\set ON_ERROR_STOP 1
-- Scénarios de sécurité de Tribe (liens, limite, RLS, J'aime, signalements, blocage, stockage).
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
create function pg_temp.expect_true(ok boolean, msg text) returns void language plpgsql as $$
begin if ok is not true then raise exception 'ATTENDU vrai : %', msg; end if; end $$;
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
select pg_temp.expect_error($$select create_post(gen_random_uuid(), 'trop tôt')$$,'profile_incomplete');
reset role; update public.profiles set onboarded_at = now(), display_name = 'Alice' where id = '00000000-0000-0000-0000-00000000000a'; set role authenticated;
select body from create_post('10000000-0000-0000-0000-000000000001', '  Bonjour la tribu  ');
select pg_temp.expect_true((select body = 'Bonjour la tribu' from posts where id = '10000000-0000-0000-0000-000000000001'), 'le texte est nettoyé');
select pg_temp.expect_error($$insert into posts (author_id, body) values (auth.uid(), 'direct')$$,'permission denied');
select pg_temp.expect_error($$insert into posts (author_id, body) values ('00000000-0000-0000-0000-00000000000b', 'usurpation')$$,'permission denied');
select pg_temp.expect_error($$select create_post(gen_random_uuid(), '   ')$$,'post_empty');
select pg_temp.expect_error($$select create_post(gen_random_uuid(), repeat('a', 2001))$$,'post_too_long');
select pg_temp.expect_true((select count(*) = 1 from posts), 'un refus ne laisse aucune publication');
-- rappel avec le même identifiant : pas de doublon
select create_post('10000000-0000-0000-0000-000000000001', 'autre texte');
select pg_temp.expect_true((select count(*) = 1 and bool_and(body = 'Bonjour la tribu') from posts), 'create_post est idempotent');
select pg_temp.as_user('b'); select count(*) as b_voit_post_de_a from posts;
insert into likes (post_id, user_id) select id, auth.uid() from posts;
insert into comments (post_id, author_id, body) select id, auth.uid(), 'Salut !' from posts;
select pg_temp.as_user('d'); select count(*) as d_voit_post_de_a_doit_etre_0 from posts;
select pg_temp.as_user('c'); select count(*) as c_voit_jaime_de_b_doit_etre_0 from likes;
select pg_temp.as_user('a'); select count(*) as a_voit_jaime_recus from likes;
-- colonne protégée
select pg_temp.expect_error($$update posts set removed_at = null$$,'permission denied');
update posts set body = 'modifié', edited_at = now();
-- modifier son texte : nettoyé, daté par la base, jamais vide sans média
update posts set body = '  modifié encore  ' where author_id = auth.uid();
select pg_temp.expect_true((select bool_and(body = 'modifié encore' and edited_at is not null) from posts where author_id = auth.uid()), 'le texte modifié est nettoyé et daté');
select pg_temp.expect_error($$update posts set body = '   ' where author_id = auth.uid()$$,'post_empty');
select pg_temp.as_user('b');
update posts set body = 'pas à moi' where id = '10000000-0000-0000-0000-000000000001';
select pg_temp.expect_true((select body = 'modifié encore' from posts where id = '10000000-0000-0000-0000-000000000001'), 'b ne modifie pas la publication de a');
select pg_temp.as_user('a');
-- santé
select pg_temp.as_user('a'); select username, interactions from tribe_health() h join profiles p on p.id=h.member_id;
-- signalements : seuil 2
-- on ne signale pas son propre contenu ; un commentaire signalé disparaît pour celui qui signale seulement
select pg_temp.as_user('a');
select pg_temp.expect_error($$select report_content('post', '10000000-0000-0000-0000-000000000001')$$,'cannot_report_own');
select pg_temp.expect_true((select count(*) = 1 from comments), 'a voit le commentaire de b');
select report_content('comment', (select id from comments limit 1), 'test');
select pg_temp.expect_true((select count(*) = 0 from comments), 'le commentaire signalé disparaît pour a');
select pg_temp.expect_true((select count(*) = 1 from reports), 'a voit son signalement');
select pg_temp.as_user('b');
select pg_temp.expect_true((select count(*) = 1 from comments), 'b voit toujours son commentaire');
select pg_temp.expect_true((select count(*) = 0 from reports), 'b ne voit pas les signalements des autres');
select pg_temp.expect_error($$select report_content('comment', (select id from comments limit 1))$$,'cannot_report_own');
select pg_temp.expect_error($$select report_content('post', gen_random_uuid())$$,'content_not_found');
select pg_temp.expect_error($$insert into reports (reporter_id, target_type, target_id) values (auth.uid(), 'post', '10000000-0000-0000-0000-000000000001')$$,'permission denied');
select pg_temp.as_user('d');
select pg_temp.expect_error($$select report_content('post', '10000000-0000-0000-0000-000000000001')$$,'content_not_found');
-- une publication signalée disparaît tout de suite pour celui qui signale, pas pour les autres
select pg_temp.as_user('b'); select report_content('post', '10000000-0000-0000-0000-000000000001', 'test');
select pg_temp.expect_true((select count(*) = 0 from posts), 'la publication signalée disparaît pour b');
select pg_temp.expect_true((select count(*) = 0 from list_posts()), 'et de son fil');
select report_content('post', '10000000-0000-0000-0000-000000000001', 'encore');
select pg_temp.as_user('c');
select pg_temp.expect_true((select count(*) = 1 from posts), 'c la voit encore : un seul signalement ne la retire pas');
select report_content('post', '10000000-0000-0000-0000-000000000001', 'test');
select pg_temp.as_user('a'); select count(*) as posts_apres_retrait_doit_etre_0 from posts;
-- les stories n'existent plus
select pg_temp.expect_error($$insert into storage.objects (bucket_id, name) values ('stories', '00000000-0000-0000-0000-00000000000a/s.jpg')$$,'row-level security');
-- blocage
select pg_temp.as_user('a'); select block_user('00000000-0000-0000-0000-00000000000b');
select link_count(auth.uid()) as a_links_apres_blocage;
select pg_temp.as_user('b'); select count(*) as b_voit_profil_a_doit_etre_0 from profiles where username='alice';
select pg_temp.expect_error($$select send_link_request('00000000-0000-0000-0000-00000000000a')$$,'user_not_found');
-- stockage
select pg_temp.as_user('a');
insert into storage.objects (bucket_id, name) values ('posts', '00000000-0000-0000-0000-00000000000a/p.jpg');
-- publier avec des médias (fichiers rangés sous posts/<moi>/<publication>/)
insert into storage.objects (bucket_id, name) values
 ('posts', '00000000-0000-0000-0000-00000000000a/20000000-0000-0000-0000-000000000001/0.jpg'),
 ('posts', '00000000-0000-0000-0000-00000000000a/20000000-0000-0000-0000-000000000001/1.jpg'),
 ('posts', '00000000-0000-0000-0000-00000000000a/20000000-0000-0000-0000-000000000002/0.mp4'),
 ('posts', '00000000-0000-0000-0000-00000000000a/20000000-0000-0000-0000-000000000003/0.mp4');
select create_post('20000000-0000-0000-0000-000000000001', '', '[{"kind":"image","path":"00000000-0000-0000-0000-00000000000a/20000000-0000-0000-0000-000000000001/0.jpg","width":1200,"height":900},{"kind":"image","path":"00000000-0000-0000-0000-00000000000a/20000000-0000-0000-0000-000000000001/1.jpg","width":900,"height":1200}]');
select pg_temp.expect_true((select count(*) = 2 and min(position) = 0 and max(position) = 1 from post_media where post_id = '20000000-0000-0000-0000-000000000001'), 'deux photos, dans l''ordre');
select create_post('20000000-0000-0000-0000-000000000002', 'Ma vidéo', '[{"kind":"video","path":"00000000-0000-0000-0000-00000000000a/20000000-0000-0000-0000-000000000002/0.mp4","width":1080,"height":1920,"duration":59.4}]');
select pg_temp.expect_error($$select create_post('20000000-0000-0000-0000-000000000003', '', '[{"kind":"video","path":"00000000-0000-0000-0000-00000000000a/20000000-0000-0000-0000-000000000003/0.mp4","duration":75}]')$$,'video_too_long');
select pg_temp.expect_error($$select create_post('20000000-0000-0000-0000-000000000003', '', '[{"kind":"video","path":"00000000-0000-0000-0000-00000000000a/20000000-0000-0000-0000-000000000003/0.mp4"}]')$$,'media_invalid');
select pg_temp.expect_error($$select create_post('20000000-0000-0000-0000-000000000004', '', '[{"kind":"image","path":"00000000-0000-0000-0000-00000000000a/20000000-0000-0000-0000-000000000004/0.jpg"}]')$$,'media_missing');
select pg_temp.expect_error($$select create_post('20000000-0000-0000-0000-000000000005', '', '[{"kind":"image","path":"00000000-0000-0000-0000-00000000000a/20000000-0000-0000-0000-000000000001/0.jpg"}]')$$,'media_invalid');
select pg_temp.expect_error($$select create_post('20000000-0000-0000-0000-000000000005', '', '[{"kind":"image","path":"00000000-0000-0000-0000-00000000000a/p.jpg"}]')$$,'media_invalid');
select pg_temp.expect_error($$select create_post('20000000-0000-0000-0000-000000000003', '', '[{"kind":"video","path":"00000000-0000-0000-0000-00000000000a/20000000-0000-0000-0000-000000000003/0.mp4","duration":10},{"kind":"video","path":"00000000-0000-0000-0000-00000000000a/20000000-0000-0000-0000-000000000003/0.mp4","duration":10}]')$$,'media_invalid');
select pg_temp.expect_error($$select create_post(gen_random_uuid(), 'x', (select jsonb_agg(jsonb_build_object('kind','image','path','x')) from generate_series(1, 11)))$$,'too_many_media');
select pg_temp.expect_error($$select create_post(gen_random_uuid(), 'x', '{"kind":"image"}')$$,'media_invalid');
select pg_temp.expect_true((select count(*) = 3 from post_media), 'les refus ne laissent aucun média');
select pg_temp.expect_error($$insert into post_media (post_id, kind, storage_path) values ('20000000-0000-0000-0000-000000000001', 'image', 'x')$$,'permission denied');
select pg_temp.expect_error($$delete from post_media$$,'permission denied');
-- le fil (a et c sont liés ; a a publié 2 fois avec des médias)
select pg_temp.expect_true((select count(*) = 2 from list_posts()), 'a voit ses publications dans son fil');
select pg_temp.expect_true((select jsonb_array_length(media) = 2 and (media -> 0 ->> 'path') like '%/0.jpg' from list_posts(p_post => '20000000-0000-0000-0000-000000000001')), 'les médias suivent, dans l''ordre');
select pg_temp.as_user('c');
select pg_temp.expect_true((select count(*) = 2 and bool_and(author_username = 'alice' and not liked_by_me and not has_comments) from list_posts()), 'c voit les publications de a, sans J''aime ni commentaire');
insert into likes (post_id, user_id) values ('20000000-0000-0000-0000-000000000001', auth.uid());
insert into comments (post_id, author_id, body) values ('20000000-0000-0000-0000-000000000001', auth.uid(), 'Beau !');
select pg_temp.expect_error($$insert into comments (post_id, author_id, body) values ('20000000-0000-0000-0000-000000000001', auth.uid(), '   ')$$,'comments_body_not_blank');
select pg_temp.expect_error($$insert into comments (post_id, author_id, body) values ('20000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-00000000000a', 'usurpation')$$,'row-level security');
select pg_temp.expect_true((select liked_by_me and has_comments from list_posts(p_post => '20000000-0000-0000-0000-000000000001')), 'c voit son J''aime et qu''il y a des commentaires');
select pg_temp.expect_true((select comment_count = 1 from list_posts(p_post => '20000000-0000-0000-0000-000000000001')), 'c voit combien de commentaires il y a');
-- notifications : créées toutes seules, lisibles par leur destinataire seulement
select pg_temp.expect_true((select count(*) = 0 from notifications where recipient_id = '00000000-0000-0000-0000-00000000000a'), 'c ne lit pas les notifications de a');
select mark_notifications_read();
select pg_temp.expect_error($$insert into notifications (recipient_id, actor_id, kind) values ('00000000-0000-0000-0000-00000000000a', auth.uid(), 'like')$$,'permission denied');
select pg_temp.as_user('a');
select pg_temp.expect_true((select count(*) = 1 from notifications where kind = 'like' and actor_id = '00000000-0000-0000-0000-00000000000c' and post_id = '20000000-0000-0000-0000-000000000001' and read_at is null), 'a est prévenu du J''aime de c, et c n''a pas pu le marquer comme lu');
select pg_temp.expect_true((select count(*) = 1 from notifications where kind = 'link_accepted' and actor_id = '00000000-0000-0000-0000-00000000000c'), 'a est prévenu que c a accepté son lien');
select pg_temp.expect_true((select count(*) = 1 from notifications where kind = 'comment' and actor_id = '00000000-0000-0000-0000-00000000000c' and comment_id is not null), 'a est prévenu du commentaire de c');
select pg_temp.expect_true((select count(*) = 1 from notifications where kind = 'link_request' and actor_id = '00000000-0000-0000-0000-00000000000d'), 'a est prévenu de la demande de d');
select pg_temp.expect_true((select count(*) = 0 from notifications where actor_id = '00000000-0000-0000-0000-00000000000b'), 'rien ne vient de b, que a a bloqué');
select pg_temp.expect_error($$update notifications set read_at = null$$,'permission denied');
select pg_temp.expect_error($$delete from notifications$$,'permission denied');
insert into likes (post_id, user_id) values ('20000000-0000-0000-0000-000000000001', auth.uid());
select pg_temp.expect_true((select count(*) = 0 from notifications where actor_id = auth.uid()), 'aimer sa propre publication ne prévient personne');
delete from likes where user_id = auth.uid();
select mark_notifications_read();
select pg_temp.expect_true((select count(*) = 0 from notifications where read_at is null), 'tout est marqué comme lu');
select pg_temp.as_user('c');
delete from likes where post_id = '20000000-0000-0000-0000-000000000001' and user_id = auth.uid();
select pg_temp.as_user('a');
select pg_temp.expect_true((select count(*) = 0 from notifications where kind = 'like'), 'un J''aime retiré retire sa notification');
select pg_temp.as_user('c');
insert into likes (post_id, user_id) values ('20000000-0000-0000-0000-000000000001', auth.uid());
select pg_temp.expect_true((select count(*) = 1 from list_posts(p_limit => 1)), 'une page à la fois');
select pg_temp.expect_true((select count(*) = 1 from list_posts(p_before => (select created_at from list_posts(p_limit => 1)), p_before_id => (select id from list_posts(p_limit => 1)))), 'la page suivante ne répète rien');
select pg_temp.expect_true((select count(*) = 2 from list_posts(p_author => '00000000-0000-0000-0000-00000000000a')), 'c voit le profil de a');
delete from posts where id = '20000000-0000-0000-0000-000000000002';
select pg_temp.expect_true((select count(*) = 2 from list_posts()), 'c ne peut pas supprimer la publication de a');
select pg_temp.as_user('d');
select pg_temp.expect_true((select count(*) = 0 from list_posts()), 'd, hors tribu, a un fil vide');
select pg_temp.expect_true((select count(*) = 0 from list_posts(p_author => '00000000-0000-0000-0000-00000000000a')), 'd ne voit pas les publications de a');
select pg_temp.expect_true((select count(*) = 0 from list_posts(p_post => '20000000-0000-0000-0000-000000000001')), 'd ne peut pas ouvrir une publication de a');
select pg_temp.expect_error($$insert into likes (post_id, user_id) values ('20000000-0000-0000-0000-000000000001', auth.uid())$$,'row-level security');
select pg_temp.expect_error($$insert into comments (post_id, author_id, body) values ('20000000-0000-0000-0000-000000000001', auth.uid(), 'intrus')$$,'row-level security');
select pg_temp.as_user('a');
select pg_temp.expect_true((select count(*) = 1 from comments where post_id = '20000000-0000-0000-0000-000000000001'), 'a lit le commentaire de c');
-- J'aime sur un commentaire : pas de compteur, l'auteur du commentaire voit qui l'a aimé
select set_config('tribe.test_comment', (select id::text from comments where post_id = '20000000-0000-0000-0000-000000000001'), false);
insert into comment_likes (comment_id, user_id) values (current_setting('tribe.test_comment')::uuid, auth.uid());
select pg_temp.expect_error($$insert into comment_likes (comment_id, user_id) values (current_setting('tribe.test_comment')::uuid, '00000000-0000-0000-0000-00000000000d')$$,'row-level security');
select pg_temp.as_user('c');
select pg_temp.expect_true((select count(*) = 1 from comment_likes where user_id = '00000000-0000-0000-0000-00000000000a'), 'c voit que a a aimé son commentaire');
select pg_temp.as_user('d');
select pg_temp.expect_true((select count(*) = 0 from comment_likes), 'd ne voit pas les J''aime des commentaires');
select pg_temp.expect_error($$insert into comment_likes (comment_id, user_id) values (current_setting('tribe.test_comment')::uuid, auth.uid())$$,'row-level security');
select pg_temp.as_user('a');
delete from comments where post_id = '20000000-0000-0000-0000-000000000001';
select pg_temp.expect_true((select not has_comments from list_posts(p_post => '20000000-0000-0000-0000-000000000001')), 'a retire un commentaire sous sa publication');
select pg_temp.expect_true((select count(*) = 0 from notifications where kind = 'comment'), 'un commentaire supprimé retire sa notification');
delete from posts where id = '20000000-0000-0000-0000-000000000002';
select pg_temp.expect_true((select count(*) = 1 from list_posts()), 'a supprime sa propre publication');
select pg_temp.expect_true((select count(*) = 2 from post_media), 'les médias de la publication supprimée partent avec elle');
select pg_temp.expect_error($$insert into storage.objects (bucket_id, name) values ('posts', '00000000-0000-0000-0000-00000000000c/p.jpg')$$,'row-level security');
select pg_temp.as_user('c'); select count(*) as c_voit_media_a from storage.objects;
select pg_temp.as_user('d'); select count(*) as d_voit_media_a_doit_etre_0 from storage.objects;
-- profil : un profil provisoire est invisible, complete_profile le crée
select pg_temp.as_user('d');
select pg_temp.expect_true((select count(*) = 2 from profiles), 'd ne voit que son profil et celui de a, le seul terminé : les profils provisoires sont invisibles');
select pg_temp.expect_true(is_username_available('Dan.Nouveau'), 'nom libre');
select pg_temp.expect_true(not is_username_available('admin'), 'nom réservé indisponible');
select pg_temp.expect_true(not is_username_available('carol'), 'nom déjà pris indisponible');
select pg_temp.expect_true(not is_username_available('user_abc'), 'préfixe provisoire indisponible');
select pg_temp.expect_error($$select complete_profile('ab', 'Dan')$$,'username_invalid');
select pg_temp.expect_error($$select complete_profile('dan nouveau', 'Dan')$$,'username_invalid');
select pg_temp.expect_error($$select complete_profile('Tribe', 'Dan')$$,'username_reserved');
select pg_temp.expect_error($$select complete_profile('user_dan', 'Dan')$$,'username_reserved');
select pg_temp.expect_error($$select complete_profile('carol', 'Dan')$$,'username_taken');
select pg_temp.expect_error($$select complete_profile('dan.nouveau', '   ')$$,'display_name_invalid');
select pg_temp.expect_true((select (complete_profile('  Dan.Nouveau ', ' Dan ')).username = 'dan.nouveau'), 'nom normalisé en minuscules');
select pg_temp.expect_true((select onboarded_at is not null and display_name = 'Dan' from profiles where id = auth.uid()), 'profil créé');
select pg_temp.as_user('c');
select pg_temp.expect_true((select count(*) = 1 from profiles where username = 'dan.nouveau'), 'un profil créé devient visible');
-- profil : on ne modifie que le sien, et seulement les colonnes permises
update profiles set bio = 'piraté' where username = 'dan.nouveau';
select pg_temp.as_user('d');
select pg_temp.expect_true((select bio = '' from profiles where id = auth.uid()), 'c ne peut pas modifier le profil de d');
select pg_temp.expect_error($$update profiles set onboarded_at = null$$,'permission denied');
select pg_temp.expect_error($$update profiles set created_at = now()$$,'permission denied');
select pg_temp.expect_error($$update profiles set username = 'Support'$$,'username_reserved');
select pg_temp.expect_error($$update profiles set avatar_path = '00000000-0000-0000-0000-00000000000c/a.jpg'$$,'profiles_avatar_in_own_folder');
select pg_temp.expect_error($$update profiles set cover_path = '00000000-0000-0000-0000-00000000000c/f.jpg'$$,'profiles_cover_in_own_folder');
update profiles set avatar_path = '00000000-0000-0000-0000-00000000000d/a.jpg', bio = 'Bonjour', cover_path = '00000000-0000-0000-0000-00000000000d/cover.jpg' where id = auth.uid();
-- ma tribu : recherche, relation, liste (a et c sont liés, a a bloqué b, d a une demande en attente vers a)
select pg_temp.as_user('c');
select pg_temp.expect_true((select (complete_profile('carol.ok', 'Carol Roy')).onboarded_at is not null), 'c termine son profil');
select pg_temp.expect_true((select count(*) = 1 from search_profiles('dan')), 'recherche par début de nom d''utilisateur');
select pg_temp.expect_true((select count(*) = 1 from search_profiles(' @DAN.N ')), 'recherche sans casse, avec @ et espaces');
select pg_temp.expect_true((select count(*) = 0 from search_profiles('d')), 'un seul caractère ne cherche rien');
select pg_temp.expect_true((select count(*) = 0 from search_profiles('%%')), 'les jokers sont pris comme du texte');
select pg_temp.expect_true((select count(*) = 0 from search_profiles('carol')), 'on ne se trouve pas soi-même');
select pg_temp.expect_true((select count(*) = 1 from search_profiles('alice')), 'un profil terminé se trouve');
select pg_temp.expect_true((select count(*) = 0 from search_profiles('bob')), 'un profil non terminé reste introuvable');
select pg_temp.as_user('d');
select pg_temp.expect_true((select count(*) = 1 from search_profiles('roy')), 'recherche par nom affiché');
select pg_temp.expect_true((select status = 'request_sent' and request_id is not null from relationship_with('00000000-0000-0000-0000-00000000000a')), 'd a envoyé une demande à a');
select pg_temp.expect_true((select status = 'none' from relationship_with('00000000-0000-0000-0000-00000000000c')), 'd et c ne sont pas liés');
select pg_temp.expect_true((select status = 'self' from relationship_with(auth.uid())), 'soi-même');
select pg_temp.expect_true((select count(*) = 0 from my_tribe()), 'd n''a personne dans sa tribu');
select pg_temp.as_user('a');
select pg_temp.expect_true((select status = 'request_received' from relationship_with('00000000-0000-0000-0000-00000000000d')), 'a a reçu la demande de d');
select pg_temp.expect_true((select status = 'linked' from relationship_with('00000000-0000-0000-0000-00000000000c')), 'a et c sont liés');
select pg_temp.expect_true((select status = 'blocked' from relationship_with('00000000-0000-0000-0000-00000000000b')), 'a a bloqué b');
select pg_temp.expect_true((select count(*) = 1 and bool_and(username = 'carol.ok') from my_tribe()), 'la tribu de a ne contient que c');
select pg_temp.expect_true((select count(*) = 0 from profiles where id = '00000000-0000-0000-0000-00000000000b'), 'a ne voit plus le profil de b');
select pg_temp.expect_true((select count(*) = 1 and bool_and(id = '00000000-0000-0000-0000-00000000000b' and username is not null) from my_blocked()), 'a retrouve b dans ses personnes bloquées');
select pg_temp.as_user('b');
select pg_temp.expect_true((select status = 'none' from relationship_with('00000000-0000-0000-0000-00000000000a')), 'b ne sait pas que a l''a bloqué');
select pg_temp.expect_true((select count(*) = 0 from my_blocked()), 'b ne voit pas les blocages des autres');
-- suppression de compte : seulement le sien, et tout part avec lui
select pg_temp.as_user('c');
select delete_account();
reset role;
select pg_temp.expect_true((select count(*) = 0 from auth.users where id = '00000000-0000-0000-0000-00000000000c'), 'compte de c supprimé');
select pg_temp.expect_true((select count(*) = 0 from public.profiles where id = '00000000-0000-0000-0000-00000000000c'), 'profil de c supprimé');
select pg_temp.expect_true((select count(*) = 0 from public.links where '00000000-0000-0000-0000-00000000000c' in (user_a, user_b)), 'liens de c supprimés');
select pg_temp.expect_true((select count(*) = 3 from auth.users where id::text like '00000000-0000-0000-0000-00000000000%'), 'les autres comptes sont intacts');
set role anon;
select pg_temp.expect_error($$select delete_account()$$,'permission denied');
select pg_temp.expect_error($$select is_username_available('x')$$,'permission denied');
select pg_temp.expect_error($$select * from search_profiles('dan')$$,'permission denied');
select pg_temp.expect_error($$select * from my_tribe()$$,'permission denied');
select pg_temp.expect_error($$select * from my_blocked()$$,'permission denied');
select pg_temp.expect_error($$select create_post(gen_random_uuid(), 'anonyme')$$,'permission denied');
select pg_temp.expect_error($$select * from list_posts()$$,'permission denied');
select pg_temp.expect_error($$select * from notifications$$,'permission denied');
select pg_temp.expect_error($$select mark_notifications_read()$$,'permission denied');
select pg_temp.expect_error($$select report_content('post', gen_random_uuid())$$,'permission denied');
select pg_temp.expect_error($$select reported_by_me('post', gen_random_uuid())$$,'permission denied');
select pg_temp.expect_error($$select * from posts$$,'permission denied');
select 'TOUS LES TESTS PASSENT' as resultat;
rollback;
