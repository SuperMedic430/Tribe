# App mobile Tribe

L'app iOS et Android, faite avec [Expo](https://expo.dev) (SDK 58), React Native et TypeScript.

## Démarrer

Prérequis : Node 22 et, sur ton téléphone, l'app **Expo Go**.

```bash
cd app
npm ci                    # installe exactement les versions prévues
cp .env.example .env      # puis remplis l'URL et la clé « publishable » du projet Supabase
npm start                 # affiche un code QR à scanner avec ton téléphone
```

## Avant chaque PR

```bash
npm run check             # marque, format, lint, types et tests : la CI lance la même chose
```

| Commande            | Rôle                                                               |
| ------------------- | ------------------------------------------------------------------ |
| `npm run lint`      | Règles de code (ESLint)                                            |
| `npm run format`    | Remet le code en forme (Prettier)                                  |
| `npm run typecheck` | Vérifie les types TypeScript                                       |
| `npm test`          | Lance les tests                                                    |
| `npm run brand`     | Régénère les couleurs, icônes et logos à partir de `design/brand/` |
| `npm run legal`     | Régénère les textes légaux de l'app à partir de `docs/legal/`      |

## Organisation

| Dossier                | Contenu                                                                                                                                                                                                                                                                          |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/`             | Les écrans. Chaque fichier est une page (Expo Router). `(auth)/` : connexion. `(tabs)/` : les onglets. `ma-tribu` et `personne/[id]` : la tribu et le profil d'une autre personne. `publier` : écrire une publication. `publication/[id]` : une publication et ses commentaires. |
| `src/components/`      | Les morceaux d'interface réutilisables (`Text`, `Screen`, `TabBar`, `CreateMenu`…).                                                                                                                                                                                              |
| `src/theme/`           | Le thème clair et sombre, lu dans les tokens du kit de marque.                                                                                                                                                                                                                   |
| `src/brand/generated/` | **Généré** à partir de `design/brand/`. Ne pas modifier à la main.                                                                                                                                                                                                               |
| `src/i18n/fr.ts`       | Tous les textes de l'app.                                                                                                                                                                                                                                                        |
| `src/lib/`             | Configuration, client Supabase, stockage sécurisé de la session, types de la base.                                                                                                                                                                                               |
| `src/auth/`            | Suivi de la session de la personne connectée.                                                                                                                                                                                                                                    |
| `src/features/`        | Par sujet (`auth`, `profile`, `tribe`, `posts`, `notifications`, `invite`) : appels à Supabase, validation des saisies, hooks de données.                                                                                                                                        |

## Règles de la maison

- **Aucune valeur de design en dur.** Couleurs, tailles et polices viennent de `@/theme` ; les textes viennent de `src/i18n/fr.ts`.
- **Un seul client Supabase** : `getSupabase()` dans `src/lib/supabase.ts`. Il n'utilise que la clé « publishable ».
- **Les écrans n'appellent jamais Supabase directement** : ils passent par `src/features/<sujet>/api.ts` et ses hooks (TanStack Query).
- **Jamais de message d'erreur brut à l'écran** : `errorMessage()` dans `src/lib/errors.ts` choisit un texte français.
- **Qui voit quoi** se décide dans `src/app/_layout.tsx` (`Stack.Protected`) : déconnecté, profil à créer, ou l'app.
- **Pas de `console.log`** : les journaux peuvent contenir des données personnelles.
- **Ajouter une dépendance** : `npx expo install <paquet>`, qui choisit la version compatible avec le SDK. Le moins de dépendances possible.
- Les règles de sécurité complètes sont dans [docs/SECURITE.md](../docs/SECURITE.md).

## Changer le design

Modifier `design/brand/` (tokens, icônes, logos), puis lancer `npm run brand` et commiter le résultat. La CI refuse une PR où les deux ne concordent plus.

## Types de la base

`src/lib/database.types.ts` est généré à partir du schéma Supabase. Après une migration :

```bash
# à la racine du dépôt, avec Docker démarré
supabase db start
supabase gen types typescript --schema public > app/src/lib/database.types.ts
```

La CI refuse une PR où les types ne suivent plus le schéma.

## Installer l'app sur un téléphone (plus tard)

Les builds se font avec EAS (`eas.json`). Il faudra un compte Expo pour le projet et choisir l'identifiant de l'app (par exemple `ca.tribe.app`) avant le premier build.
