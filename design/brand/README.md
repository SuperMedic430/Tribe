# Kit de marque Tribe

Le logo, les icônes, les couleurs et les typos de l'app. La vision derrière tout ça est dans [docs/VISION.md](../../docs/VISION.md).

Le canevas d'idéation complet (toutes les rondes, la paroi, les essais) est sur Claude Design, dans le projet Tribe.

## Le logo : T·ribe

Le T est une personne aux bras ouverts. Sa tête est le seul point ocre rouge du logo. Les lettres « ribe » sont peintes au même pinceau ; le point du i est en charbon. La version principale pose le mot sur un coup de pinceau ocre jaune.

| Fichier | Quand l'utiliser |
| --- | --- |
| `logo/tribe-logo-pinceau.svg` | **Logo principal** : écran d'accueil, site, réseaux, affiches. |
| `logo/tribe-logo-calcaire.svg` | Pinceau discret, pour l'en-tête de l'app. |
| `logo/tribe-logo-nuit.svg` | Mode sombre : pinceau ocre rouge, mot en kaolin, tête ocre jaune. |
| `logo/tribe-logo.svg` | Sans pinceau, quand le fond est déjà chargé. |
| `logo/tribe-logo-clair.svg` | Sans pinceau, sur fond foncé. |
| `logo/tribe-logo-plat.svg` | Sans texture : impression, broderie, tout ce qui ne gère pas les filtres. |
| `logo/tribe-symbole.svg` | Le T humain seul : avatar, favicon, filigrane. |
| `logo/app-icon.svg` | Icône d'app 1024 × 1024 (Expo : `icon` et `adaptiveIcon`). |

Les SVG texturés utilisent des filtres SVG (`feTurbulence`), que **react-native-svg ne supporte pas**. Dans l'app, utiliser les PNG de `logo/png/` (1x, 2x, 3x) ou les versions `-plat`.

### Règles
- Zone de protection : la hauteur de la tête du T, tout autour.
- Taille minimale : 72 px de large pour le mot, 20 px pour le symbole.
- Une seule tête rouge. Ne pas recolorer le point du i, ne pas déformer, ne pas ajouter d'ombre.
- Sur photo : utiliser la version avec pinceau, qui garde le mot lisible.

## Couleurs

Les pigments de la paroi. Le détail (clair, sombre, tokens d'espacement et de rayons) est dans `tokens/tokens.json` et `tokens/theme.ts`.

| Pigment | Hex | Rôle |
| --- | --- | --- |
| Ocre rouge | `#A0452E` | Accent principal, actions, la tête du T |
| Ocre jaune | `#C8963E` | Coup de pinceau, mises en avant |
| Terre de Sienne | `#8A5A3C` | Illustrations, détails |
| Charbon | `#2B2522` | Texte, traits, icônes |
| Pierre | `#EDE3D1` | Surfaces |
| Kaolin | `#F4EEE3` | Cartes, texte sur fond foncé |
| Braise | `#E07A4A` | Accent en mode sombre |

## Typographie

| Usage | Police | Note |
| --- | --- | --- |
| Moments forts | Caveat Brush | Titres d'accueil, écrans vides, invitations. Avec parcimonie. |
| Titres d'interface | Bricolage Grotesque 700 / 800 | Chaleureux, un peu irrégulier. |
| Texte | Inter 400 / 500 / 600 | Lisible à toutes les tailles. |

Toutes sont gratuites sur Google Fonts et disponibles dans Expo via `@expo-google-fonts`. Le logo n'est pas une police : il est dessiné.

## Icônes

18 icônes peintes, grille 64 × 64, trait de 5,5 (environ 2 px à 24 px). La forme utilise `currentColor` : elle prend la couleur du texte, claire ou foncée. L'accent ocre est fixe.

Dans React Native : `react-native-svg` + `react-native-svg-transformer`, puis `import Feu from '@/design/brand/icons/tribe-feu.svg'` et `<Feu width={24} height={24} color={colors.text} />`.

| Fichier | Nom | Usage |
| --- | --- | --- |
| `tribe-feu.svg` | Le feu | Fil d’accueil |
| `tribe-decouverte.svg` | Découverte | Trouver des gens |
| `tribe-peindre.svg` | Peindre | Publier |
| `tribe-texter.svg` | Texter | Messages |
| `tribe-partager.svg` | Partager | Passer à la tribu |
| `tribe-marque.svg` | Laisser sa marque | Réagir |
| `tribe-commenter.svg` | Commenter | Répondre |
| `tribe-tribu.svg` | Ma tribu | Tes liens |
| `tribe-inviter.svg` | Inviter | Ajouter un lien |
| `tribe-retirer.svg` | Libérer une place | Retirer un lien |
| `tribe-paroi.svg` | Ma paroi | Profil |
| `tribe-braises.svg` | Les braises | Stories 24 h |
| `tribe-tambour.svg` | Le tambour | Notifications |
| `tribe-chercher.svg` | Chercher | Recherche |
| `tribe-photo.svg` | Photo | Appareil de l’app |
| `tribe-sante.svg` | Santé de la tribu | Liens qui s’éteignent |
| `tribe-reglages.svg` | Réglages | Le cairn |
| `tribe-signaler.svg` | Signaler | La tribu s’autogère |

Onglet actif : souligner l'icône d'un petit coup de pinceau ocre rouge, plutôt que de la remplir.

## Regénérer

Les fichiers sont générés par des scripts Python (squelette des lettres, pinceau, icônes). Les sources sont conservées avec le canevas de design ; demander à Claude dans le projet Tribe pour toute modification.
