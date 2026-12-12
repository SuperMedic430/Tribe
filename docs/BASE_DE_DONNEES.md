# Base de données (Supabase)

Le backend de Tribe est un projet Supabase dédié, dans une organisation Supabase « Tribe » séparée de tout autre compte. Le schéma vit dans `supabase/migrations/` : on ne modifie jamais la base à la main, on ajoute une migration.

## Tables

| Table | Rôle |
|---|---|
| `profiles` | Profil minimal : nom d'utilisateur, nom affiché, bio, photo. Créé automatiquement à l'inscription. |
| `links` | La tribu : un lien mutuel par paire (`user_a < user_b`). |
| `link_requests` | Demandes de lien : en attente, acceptée, refusée, annulée. |
| `blocks` | Blocages. |
| `posts`, `post_media` | Publications (texte) et leurs photos ou vidéos (10 au maximum). |
| `stories` | Braises : expirent 24 h après leur création. |
| `reactions` | Une marque (emoji) par personne et par publication. |
| `comments` | Commentaires. |
| `reports` | Signalements. |
| `app_settings` | Réglages : limite de liens (200), seuil de signalements (5), durée des stories (24 h). |

## Règles appliquées par la base

- **200 liens au maximum** : vérifié à l'envoi d'une demande et, de façon sûre, au moment où le lien est créé (verrou par personne, donc deux acceptations simultanées ne peuvent pas dépasser la limite).
- **Comptes privés** : une publication, un média, une story ou un commentaire n'est lisible que par son auteur et sa tribu.
- **Compteurs cachés** : on voit ses propres marques, et l'auteur voit celles laissées sur ses publications. Personne ne peut compter les marques des autres.
- **Signalements** : au-delà du seuil, le contenu est retiré automatiquement (`removed_at`).
- **Blocage** : coupe le lien, annule les demandes, et les deux comptes deviennent invisibles l'un pour l'autre.
- Les visiteurs non connectés n'ont accès à rien.

## Fonctions à appeler depuis l'app (RPC)

| Fonction | Usage |
|---|---|
| `send_link_request(p_addressee)` | Envoie une demande. Si l'autre personne nous avait déjà fait une demande, le lien est créé directement. |
| `respond_to_link_request(p_request_id, p_accept)` | Accepter ou refuser une demande reçue. |
| `cancel_link_request(p_request_id)` | Annuler une demande envoyée. |
| `remove_link(p_other)` | Retirer quelqu'un de sa tribu. |
| `block_user(p_other)`, `unblock_user(p_other)` | Bloquer, débloquer. |
| `report_content(p_target_type, p_target_id, p_reason)` | Signaler une publication, un commentaire ou une story. |
| `tribe_health(p_days)` | Santé de la tribu : les membres avec qui on échange le moins, sur 90 jours par défaut. Sert à l'ordre et aux notifications, pas à afficher des chiffres. |

Les erreurs métier ont un message court à traduire dans l'app : `tribe_full`, `already_linked`, `request_already_pending`, `request_not_found`, `user_not_found`, `not_linked`, `content_not_found`.

Le fil se lit directement : `select * from posts order by created_at desc`. La sécurité ne renvoie que les publications de la tribu.

## Stockage des médias

Trois compartiments privés : `avatars`, `posts`, `stories`. Chaque fichier est rangé sous `<id de l'utilisateur>/…`. Les avatars sont lisibles par les utilisateurs connectés, les médias de publications et de stories seulement par la tribu.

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

Ces valeurs ne vont jamais dans le dépôt, dans un fichier `.env` commité ni dans une discussion. L'app mobile, elle, n'utilise que l'URL du projet et la clé « publishable » (voir `.env.example`).

## Décisions à valider

Les réglages suivants reprennent les questions ouvertes de la vision et se changent dans `app_settings` par une migration :
- seuil de signalements (5 pour l'instant) ;
- période de la santé de la tribu (90 jours par défaut) ;
- la section Découverte, l'import des contacts et les liens d'invitation ne sont pas encore modélisés.
