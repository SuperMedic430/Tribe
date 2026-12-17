# Kit de marque Tribe

Le logo, les icônes, les couleurs et les typos de l'app. La vision derrière tout ça est dans [docs/VISION.md](../../docs/VISION.md).

Le canevas d'idéation complet (toutes les rondes, la paroi, les essais) est sur Claude Design, dans le projet Tribe.

## Le logo : T·ribe

Le T est une personne aux bras ouverts. Sa tête est le seul point ocre rouge du logo. Les lettres « ribe » sont peintes au même pinceau ; le point du i est en charbon. La version principale est le mot seul, sans coup de pinceau derrière.

| Fichier                                                    | Quand l'utiliser                                                                                                                                                                                            |
| ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `logo/tribe-logo.svg`                                      | **Logo principal** : en-tête de l'app, écran d'accueil, site.                                                                                                                                               |
| `logo/tribe-logo-clair.svg`                                | Logo principal sur fond foncé (mode sombre).                                                                                                                                                                |
| `logo/tribu-logo.svg`, `logo/tribu-logo-clair.svg`         | **Logo public « Tribu »** (choisi par JC le 2026-12-16) : même pinceau, le e remplacé par un u. C'est celui de l'app, du site et de l'App Store. Les fichiers `tribe-logo*` gardent l'ancien mot « Tribe ». |
| `logo/tribe-logo-plat.svg`                                 | Sans texture : impression, broderie, tout ce qui ne gère pas les filtres.                                                                                                                                   |
| `logo/tribe-symbole.svg`                                   | Le T humain seul : avatar, favicon, filigrane.                                                                                                                                                              |
| `logo/app-icon.svg`                                        | Icône d'app 1024 × 1024 (Expo : `icon` et `adaptiveIcon`).                                                                                                                                                  |
| `logo/tribe-logo-pinceau.svg`                              | Variante sur coup de pinceau ocre jaune : affiches, réseaux, sur photo.                                                                                                                                     |
| `logo/tribe-logo-calcaire.svg`, `logo/tribe-logo-nuit.svg` | Variantes pinceau discrètes (claire, sombre).                                                                                                                                                               |

Les SVG texturés utilisent des filtres SVG (`feTurbulence`), que **react-native-svg ne supporte pas**. Dans l'app, utiliser les PNG de `logo/png/` (1x, 2x, 3x) ou les versions `-plat`.

### Règles

- Zone de protection : la hauteur de la tête du T, tout autour.
- Taille minimale : 72 px de large pour le mot, 20 px pour le symbole.
- Une seule tête rouge. Ne pas recolorer le point du i, ne pas déformer, ne pas ajouter d'ombre.
- Sur photo : utiliser la variante pinceau, qui garde le mot lisible.
- Contraste : texte principal charbon `#1F1A17` sur fond clair, kaolin `#F6EFE3` sur fond sombre. Pas de texte gris pâle.

## Couleurs

Les pigments de la paroi. Le détail (clair, sombre, tokens d'espacement et de rayons) est dans `tokens/tokens.json` et `tokens/theme.ts`.

| Pigment         | Hex       | Rôle                                    |
| --------------- | --------- | --------------------------------------- |
| Ocre rouge      | `#A0452E` | Accent principal, actions, la tête du T |
| Ocre jaune      | `#C8963E` | Coup de pinceau, mises en avant         |
| Terre de Sienne | `#8A5A3C` | Illustrations, détails                  |
| Charbon         | `#2B2522` | Texte, traits, icônes                   |
| Pierre          | `#EDE3D1` | Surfaces                                |
| Kaolin          | `#F4EEE3` | Cartes, texte sur fond foncé            |
| Braise          | `#E07A4A` | Accent en mode sombre                   |

## Typographie

| Usage              | Police                        | Note                                                          |
| ------------------ | ----------------------------- | ------------------------------------------------------------- |
| Moments forts      | Caveat Brush                  | Titres d'accueil, écrans vides, invitations. Avec parcimonie. |
| Titres d'interface | Bricolage Grotesque 700 / 800 | Chaleureux, un peu irrégulier.                                |
| Texte              | Inter 400 / 500 / 600         | Lisible à toutes les tailles.                                 |

Toutes sont gratuites sur Google Fonts et disponibles dans Expo via `@expo-google-fonts`. Le logo n'est pas une police : il est dessiné.

## Icônes

21 icônes peintes, grille 64 × 64, trait de 5,5 (environ 2 px à 24 px). La forme utilise `currentColor` : elle prend la couleur du texte, claire ou foncée. L'accent ocre est fixe.

Dans React Native : `react-native-svg` + `react-native-svg-transformer`, puis `import Accueil from '@brand/icons/tribe-accueil.svg'` et `<Accueil width={24} height={24} color={colors.text} />`.

| Fichier                  | Nom                   | Usage                                                                      |
| ------------------------ | --------------------- | -------------------------------------------------------------------------- |
| `tribe-decouverte.svg`   | Découverte            | Onglet pour trouver des gens (boussole)                                    |
| `tribe-commenter.svg`    | Commenter             | Répondre (bulle ronde, point ocre)                                         |
| `tribe-tribu.svg`        | Ma tribu              | Tes liens                                                                  |
| `tribe-inviter.svg`      | Inviter               | Ajouter un lien                                                            |
| `tribe-retirer.svg`      | Libérer une place     | Retirer un lien                                                            |
| `tribe-chercher.svg`     | Chercher              | Recherche                                                                  |
| `tribe-photo.svg`        | Photo                 | Appareil de l’app                                                          |
| `tribe-sante.svg`        | Santé de la tribu     | Liens qui s’éteignent                                                      |
| `tribe-reglages.svg`     | Réglages              | Le cairn                                                                   |
| `tribe-signaler.svg`     | Signaler              | La tribu s’autogère                                                        |
| `tribe-accueil.svg`      | Accueil               | La grotte, le fil                                                          |
| `tribe-creer.svg`        | Créer                 | Photo, vidéo ou texte                                                      |
| `tribe-moi.svg`          | Profil                | Toi, en personne (silhouette)                                              |
| `tribe-jaime.svg`        | J’aime, Notifications | Réagir ; sert aussi d'onglet Notifications                                 |
| `tribe-jaime-plein.svg`  | J’aime (actif)        | Réaction posée                                                             |
| `tribe-video.svg`        | Vidéo                 | Publier une vidéo                                                          |
| `tribe-texte.svg`        | Texte                 | Écrire un texte                                                            |
| `tribe-camera.svg`       | Caméra                | Menu Créer : ouvrir l'appareil (sans accent, lisible sur la pastille ocre) |
| `tribe-bibliotheque.svg` | Bibliothèque          | Caméra : ouvrir la pellicule quand la dernière photo n'est pas accessible  |
| `tribe-ecrire.svg`       | Écrire (Aa)           | Menu Créer : écrire un texte (sans accent, lisible sur la pastille ocre)   |
| `tribe-retour.svg`       | Retour                | Revenir                                                                    |

Navigation : cinq onglets dans la barre du bas, Accueil (la grotte), Découverte, Créer (le + peint, qui ouvre « Caméra » et « Texte »), Notifications et Mon profil. Pas de loupe en haut. Pas de stories, pas de messages privés, pas de groupes.

Onglet actif : souligner l'icône d'un petit coup de pinceau ocre rouge, plutôt que de la remplir.

## Regénérer

Les fichiers sont générés par des scripts Python (squelette des lettres, pinceau, icônes). Les sources sont conservées avec le canevas de design ; demander à Claude dans le projet Tribe pour toute modification.
