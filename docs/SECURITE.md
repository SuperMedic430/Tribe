# Sécurité

Tribe garde des photos, des vidéos et des liens entre des personnes réelles, dans des comptes privés. La sécurité n'est pas une étape : chaque PR doit respecter ces règles.

## Principes

1. **La base décide, pas l'app.** Toute règle (qui voit quoi, limite de 200, signalements) est appliquée dans Postgres par la sécurité au niveau des lignes (RLS) et par des fonctions. L'app ne fait qu'afficher : une app modifiée ne doit rien pouvoir obtenir de plus.
2. **Le téléphone n'a que la clé « publishable ».** La clé secrète (`sb_secret_…`, `service_role`) contourne toutes les règles : elle n'est jamais dans l'app, dans le dépôt ni dans une discussion.
3. **Le moins de données possible.** On ne collecte que ce dont une fonction a besoin. Pas de pistage publicitaire, pas d'outil d'analyse qui suit les personnes.
4. **Privé par défaut.** Tout nouveau contenu, toute nouvelle table et tout nouveau compartiment de fichiers est invisible tant qu'une règle ne l'ouvre pas explicitement.

## Règles pour la base (Supabase)

- RLS activée sur chaque table, avec au moins un scénario dans `supabase/tests/rls_scenarios.sql` qui prouve qu'un étranger ne voit rien.
- Les fonctions `security definer` fixent `search_path = ''` et vérifient elles-mêmes `auth.uid()`.
- Aucun changement à la main dans la base de production : une migration, relue en PR, appliquée par GitHub Actions.
- Les médias sont dans des compartiments privés ; on y accède par des URL signées de courte durée.

## Règles pour l'app

- La session est gardée dans le trousseau du téléphone (Keychain sur iOS, Keystore sur Android), jamais en clair.
- Aucune donnée personnelle dans les journaux, les rapports d'erreur ou les URL.
- Toute entrée est validée avant l'envoi, et la base la valide de nouveau.
- Les dépendances sont peu nombreuses, à des versions fixées (`package-lock.json`), et auditées par la CI.
- Les variables `EXPO_PUBLIC_…` sont visibles par tout le monde dans l'app publiée : on n'y met jamais un secret.

## Règles pour le dépôt

- Pas de push direct sur `main` ; une revue et une CI verte avant chaque fusion.
- Les actions GitHub sont fixées à un commit précis et n'ont que les permissions nécessaires.
- La CI refuse une clé secrète Supabase ou un fichier `.env` commité, et toute dépendance avec une faille connue grave.
- Les secrets de déploiement vivent dans l'environnement GitHub `production`, saisis par un propriétaire du dépôt.

## Réglages à faire dans Supabase (propriétaire du projet)

Voir « Connexion » dans [BASE_DE_DONNEES.md](BASE_DE_DONNEES.md) : modèle de courriel avec le code, expiration courte, service d'envoi propre à Tribe.

## Réglages à faire dans GitHub (propriétaire du dépôt)

Ces réglages ne se font pas par une PR :
- Protection de la branche `main` : PR obligatoire, une approbation, vérifications de la CI requises, pas de « force push ».
- Activer « Dependency graph », « Secret scanning » et « Push protection », les alertes Dependabot et « Private vulnerability reporting ».
- Environnement `production` : exiger l'approbation d'un propriétaire avant un déploiement.

## Signaler une faille

Voir [SECURITY.md](../SECURITY.md).
