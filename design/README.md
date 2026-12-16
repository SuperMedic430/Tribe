# Design de Tribe

Tout le design de l'app est ici. C'est la seule source : le thème de l'app est tiré de `brand/tokens/`.

| Où | Quoi |
| --- | --- |
| [`brand/`](brand/README.md) | Kit de marque : logo T·ribe, icône d'app, 18 icônes peintes, couleurs, typos, tokens |
| [`maquettes/ecrans-iphone.png`](maquettes/ecrans-iphone.png) | Les écrans de référence (Accueil, Découverte, Notifications, Mon profil, Ma tribu, menu +, mode sombre) |
| [`prototype/index.html`](prototype/index.html) | Prototype cliquable : télécharger le fichier et l'ouvrir dans un navigateur |

## Ce qui fait foi

- **`brand/tokens/tokens.json`** fait foi pour les couleurs, polices, espacements et rayons. Le code de l'app lit ce fichier ; on ne recopie jamais une valeur à la main dans un écran.
- **Les maquettes** montrent l'intention. Si une maquette et une décision écrite dans [docs/VISION.md](../docs/VISION.md) se contredisent, la vision gagne. Exemple : dans la maquette, le menu du + a encore des sous-titres ; la décision est trois mots seulement, « Photo », « Vidéo », « Texte ».

## Navigation

Cinq onglets dans la barre du bas : **Accueil · Découverte · + · Notifications · Mon profil**. Pas de loupe en haut : on cherche des gens dans Découverte. Le logo est centré en haut de l'accueil et disparaît au défilement.

## Changer le design

Un changement de design passe par une PR qui modifie ce dossier, comme le code.
