# Base de données (Supabase)

Le backend de Tribe est un projet Supabase dédié, dans une organisation Supabase « Tribe » séparée de tout autre compte. Depuis le 2026-12-16, c'est le projet « Tribu Canada », hébergé au Canada (région Canada Central, `ca-central-1`) pour respecter la Loi 25. L'ancien projet aux États-Unis ne sert plus et sera supprimé une fois la bascule confirmée. Le schéma vit dans `supabase/migrations/` : on ne modifie jamais la base à la main, on ajoute une migration.

## Tables

| Table | Rôle |
|---|---|
| `profiles` | Profil minimal : nom d'utilisateur, nom affiché, bio, photo. Créé automatiquement à l'inscription avec un nom provisoire (`user_…`) ; `onboarded_at` est rempli quand la personne a choisi son nom. |
| `links` | La tribu : un lien mutuel par paire (`user_a < user_b`). |
| `link_requests` | Demandes de lien : en attente, acceptée, refusée, annulée. |
| `blocks` | Blocages. |
| `posts`, `post_media` | Publications (texte) et leurs photos ou vidéos (10 au maximum). |
| `likes` | Un « J'aime » par personne et par publication. |
| `comments` | Commentaires. |
| `notifications` | Ce qui m'arrive : demande de lien, lien accepté, J'aime, commentaire. Écrites seulement par des déclencheurs de la base ; chacun ne lit que les siennes, et jamais celles d'une personne bloquée. Retirées avec la publication, le commentaire, le J'aime ou la demande d'origine. |
| `reports` | Signalements. |
| `app_settings` | Réglages : limite de liens (200), seuil de signalements (5). |

## Règles appliquées par la base

- **200 liens au maximum** : vérifié à l'envoi d'une demande et, de façon sûre, au moment où le lien est créé (verrou par personne, donc deux acceptations simultanées ne peuvent pas dépasser la limite).
- **Comptes privés** : une publication, un média ou un commentaire n'est lisible que par son auteur et sa tribu.
- **Compteurs cachés** : on voit ses propres J'aime, et l'auteur voit ceux reçus sur ses publications. Personne ne peut compter les J'aime des autres.
- **Signalements** : au-delà du seuil, le contenu est retiré automatiquement (`removed_at`).
- **Blocage** : coupe le lien, annule les demandes, et les deux comptes deviennent invisibles l'un pour l'autre.
- **Profil non terminé = invisible** : tant que `onboarded_at` est vide, seule la personne voit son profil.
- **Noms d'utilisateur** : toujours en minuscules, uniques, 3 à 30 caractères (lettres, chiffres, point, tiret bas). Une liste de noms est réservée (`admin`, `tribe`, `support`…) et le préfixe `user_` est gardé pour les noms provisoires.
- **Photo de profil** : `avatar_path` doit pointer dans le dossier de la personne (`<son id>/…`).
- Les visiteurs non connectés n'ont accès à rien.

## Fonctions à appeler depuis l'app (RPC)

| Fonction | Usage |
|---|---|
| `is_username_available(p_username)` | Dit si un nom d'utilisateur est libre (ni pris, ni réservé, ni mal formé). |
| `complete_profile(p_username, p_display_name)` | Termine l'inscription : choisit le nom d'utilisateur et le nom affiché, puis rend le profil visible. Sert aussi à les modifier ensuite. |
| `delete_account()` | Supprime le compte de la personne connectée et tout son contenu (cascade). L'app efface d'abord ses fichiers dans le stockage. |
| `create_post(p_id, p_body, p_media)` | Publie : crée la publication et ses médias d'un seul geste. Refuse une publication vide, plus de 2000 caractères, plus de 10 photos, plus d'une vidéo, une vidéo de plus de 60 s, ou un fichier qui n'est pas dans `posts/<moi>/<p_id>/`. Rappelée avec le même `p_id`, elle rend la publication déjà créée. C'est la seule façon de publier : l'écriture directe dans `posts` et `post_media` est fermée. |
| `list_posts(p_author, p_post, p_before, p_before_id, p_limit)` | Sans argument : le fil (mes publications et celles de ma tribu), de la plus récente à la plus ancienne, par pages de 20. Avec `p_author` : les publications d'une personne. Avec `p_post` : une seule publication. Rend l'auteur, les médias, si J'AI aimé et s'il y a des commentaires. Ne rend jamais de compteur. |
| `search_profiles(p_query)` | Cherche des personnes par début de nom d'utilisateur ou par nom affiché (2 caractères au moins, 20 résultats au plus). Ne rend ni soi-même, ni les profils non terminés, ni les personnes bloquées. |
| `relationship_with(p_other)` | Où on en est avec une personne : `self`, `linked`, `request_sent`, `request_received`, `blocked` (seulement si c'est moi qui ai bloqué) ou `none`, avec l'identifiant de la demande en cours. |
| `my_tribe()` | Les profils des membres de ma tribu, par ordre alphabétique. |
| `my_blocked()` | Les personnes que j'ai bloquées (identifiant et nom seulement), pour pouvoir les débloquer : leur profil m'est sinon invisible. |
| `send_link_request(p_addressee)` | Envoie une demande. Si l'autre personne nous avait déjà fait une demande, le lien est créé directement. |
| `respond_to_link_request(p_request_id, p_accept)` | Accepter ou refuser une demande reçue. |
| `cancel_link_request(p_request_id)` | Annuler une demande envoyée. |
| `remove_link(p_other)` | Retirer quelqu'un de sa tribu. |
| `block_user(p_other)`, `unblock_user(p_other)` | Bloquer, débloquer. |
| `mark_notifications_read()` | Marque toutes mes notifications comme vues (éteint la pastille de l'onglet). |
| `report_content(p_target_type, p_target_id, p_reason)` | Signaler une publication ou un commentaire (pas le sien). Le contenu est aussitôt caché à la personne qui signale ; au seuil, il est retiré pour tous. |
| `reported_by_me(p_target_type, p_target_id)` | Sert aux règles de lecture : vrai si j'ai signalé ce contenu. |
| `tribe_health(p_days)` | Santé de la tribu : les membres avec qui on échange le moins, sur 90 jours par défaut. Sert à l'ordre et aux notifications, pas à afficher des chiffres. |

Les erreurs métier ont un message court à traduire dans l'app : `tribe_full`, `already_linked`, `request_already_pending`, `request_not_found`, `user_not_found`, `not_linked`, `content_not_found`, `not_authenticated`, `username_invalid`, `username_reserved`, `username_taken`, `display_name_invalid`, `profile_not_found`. L'app les traduit dans `app/src/lib/errors.ts`.

Le fil se lit directement : `select * from posts order by created_at desc`. La sécurité ne renvoie que les publications de la tribu.

## Connexion

Sans mot de passe : la personne reçoit un code à 6 chiffres par courriel (`signInWithOtp`, puis `verifyOtp`). La même étape crée le compte ou reconnecte. Apple viendra s'ajouter (obligatoire sur l'App Store dès qu'on offre Google), Google plus tard.

Réglages à faire dans le tableau de bord Supabase (ils ne passent pas par une migration) :
- Authentication > Emails : les modèles « Magic link or OTP » et « Confirm sign up » doivent afficher le code `{{ .Token }}` et non un lien. Supabase ne permet de modifier les modèles qu'une fois un SMTP personnalisé branché.
- Authentication > Sign In / Providers > Email : code à 6 chiffres, valide 10 minutes (fait le 2026-12-16 sur le projet au Canada ; Supabase met 8 chiffres et 1 heure par défaut).
- Authentication > Emails > SMTP : brancher un service d'envoi propre à Tribe. Le service inclus par Supabase est limité à quelques courriels par heure et ne convient pas à une bêta.

## Stockage des médias

Deux compartiments privés : `avatars` et `posts`. Chaque fichier est rangé sous `<id de l'utilisateur>/…`. Les avatars sont lisibles par les utilisateurs connectés, les médias des publications seulement par la tribu.

## Travailler en local

Prérequis : Docker et la [CLI Supabase](https://supabase.com/docs/guides/local-development/cli/getting-started).

```bash
supabase start                 # base locale + migrations
supabase migration new nom     # nouvelle migration
supabase db reset              # rejoue toutes les migrations
psql "$(supabase status -o env | grep '^DB_URL=' | cut -d= -f2- | tr -d '"')" -f supabase/tests/rls_scenarios.sql
```

## Lien avec GitHub

Le flux `.github/workflows/supabase.yml` :
- sur chaque PR qui touche `supabase/`, démarre Supabase en local, applique les migrations et rejoue les scénarios de sécurité ;
- après fusion dans `main`, applique les nouvelles migrations au projet Supabase (`supabase db push`).

Il a besoin de trois secrets GitHub (Settings > Secrets and variables > Actions), dans un environnement nommé `production` :

| Secret | Où le trouver |
|---|---|
| `SUPABASE_ACCESS_TOKEN` | supabase.com > Account > Access Tokens > Generate new token (nommé « GitHub Actions Tribe »). |
| `SUPABASE_DB_PASSWORD` | Le mot de passe de la base choisi à la création du projet (réinitialisable dans Project Settings > Database). |
| `SUPABASE_PROJECT_ID` | L'identifiant du projet (Project Settings > General > Reference ID). |

Ces valeurs ne vont jamais dans le dépôt, dans un fichier `.env` commité ni dans une discussion. L'app mobile, elle, n'utilise que l'URL du projet et la clé « publishable » (voir `app/.env.example`).

## Hors du produit
Pas de stories, de messages privés ni de discussions de groupe (décision du 2026-12-12).

## Décisions à valider

Les réglages suivants reprennent les questions ouvertes de la vision et se changent dans `app_settings` par une migration :
- seuil de signalements (5 pour l'instant) ;
- période de la santé de la tribu (90 jours par défaut) ;
- la section Découverte, l'import des contacts et les liens d'invitation ne sont pas encore modélisés.
