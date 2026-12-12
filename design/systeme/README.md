# Tribe

Tribe est un réseau social à échelle humaine : ta tribu, c'est 200 personnes au maximum. L'identité revient à nos racines d'Homo sapiens, aux petits groupes où chacun connaissait chacun. Elle s'inspire des peintures rupestres (Lascaux, Chauvet) : mains négatives au pochoir, traits au doigt ou au charbon, tons de terre. Ce système est une **première version à valider par l'équipe** ; les valeurs viennent de `docs/VISION.md` du dépôt Tribe.

## Principe

Chaleureux et moderne, jamais folklorique. L'app reste simple et rapide ; l'inspiration rupestre est une couche d'identité, pas un obstacle. Quand on hésite, on choisit la lisibilité.

## Ton et vocabulaire

Français, tutoiement, phrases courtes. On parle de personnes, jamais de chiffres de popularité.

| Dans l'app | Veut dire |
| --- | --- |
| Autour du feu | le fil chronologique |
| Ma tribu | la liste de liens (200 au maximum) |
| Laisser sa marque | réagir à une publication |
| Les parois | le profil, où l'on peint ses publications |
| Peindre | publier une photo ou une vidéo |

Exemples : « Laisse ta marque », « Ta tribu est pleine. Libère une place pour ajouter quelqu'un. », « Tu es à jour. Rien d'autre autour du feu depuis hier. »

Interdits : compteurs de mentions j'aime ou d'abonnés, « tendances », « recommandé pour toi », emojis dans l'interface.

## Couleurs

- `pierre` est le fond partout. `calcaire` fait les cartes et les champs.
- `charbon` pour le texte, `terre` pour le texte secondaire.
- `ocre-rouge` est la couleur de la marque : un seul bouton principal par écran, la marque laissée, l'onglet actif. Texte dessus : `sur-ocre`.
- `ocre-jaune` pour l'anneau des photos de profil, l'onglet actif sur charbon et le décor. Jamais de texte en ocre-jaune sur pierre.
- `sienne` pour les figures et traits décoratifs.

## Publications

Tribe n'a pas de stories. Une publication est une photo ou une vidéo, avec un message facultatif, prise dans l'app. Elle reste sur les parois de son auteur et passe dans le fil de sa tribu, dans l'ordre chronologique.

## Typographie

- **Caveat Brush** (famille `trace`, Google Fonts) : titres d'écran, nom de la marque. Elle a l'air tracée au charbon. Jamais pour un paragraphe.
- **Work Sans** (famille `texte`, Google Fonts) : tout le reste. Sobre et très lisible.

## Formes et espace

- Contours légèrement irréguliers : les cartes peuvent avoir des rayons inégaux (par exemple `24px 20px 26px 18px`) pour un air taillé à la main, sans exagérer.
- Pas d'ombres portées : le relief vient du contraste pierre / calcaire.
- Marges d'écran `space-6`, sections séparées de `space-8`. Zones tactiles de 44 px au minimum.

## Iconographie

Icônes au trait, 24 px, trait de 2 px, bouts arrondis, en `charbon` ou `ocre-rouge`. La main au pochoir sert d'icône pour « laisser sa marque ». Pas d'emojis.

## Logo, figures et texture

- **Logo** : en cours de dessin par un membre de l'équipe. Il sera ajouté ici quand il sera prêt ; d'ici là, les maquettes lui gardent un emplacement.
- **Figures** (`assets/figure-cerf.svg`) : figures animales simples en `sienne`, pour les états vides, l'accueil et la fin du fil. Une seule par écran.
- **Grain de pierre** (`assets/grain-pierre.svg`) : texture en mosaïque, très légère, posée sur le fond `pierre` des écrans. Jamais sur une photo.

## Questions ouvertes

Palette, polices et vocabulaire sont des pistes de `VISION.md`, pas encore validées. Le logo est en cours de dessin.
