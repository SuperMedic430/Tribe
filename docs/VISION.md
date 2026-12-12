# Tribe : vision du produit

> Un réseau social à échelle humaine. Ta tribu, c'est 200 personnes au maximum.

## Le problème
Les réseaux sociaux actuels sont déshumanisés : algorithmes de recommandation, contenu et interactions de plus en plus générés par l'IA, communautés trop grandes pour être réelles. Les humains décrochent.

## La réponse : Tribe
Inspiré du nombre de Dunbar : l'humain ne peut entretenir qu'environ 150 à 200 relations significatives. Tribe impose cette limite et ne montre que le contenu des gens de ta tribu, dans l'ordre chronologique, comme aux débuts d'Instagram.

## Identité : la tribu
Tribe revient à nos racines d'Homo sapiens. Pendant des dizaines de milliers d'années, l'humain a vécu en petits groupes où chacun connaissait chacun. Tribe transpose ce mode de vie au numérique : un cercle restreint, des liens réels, des traces laissées à la main.

Cette idée guide le logo, le design de l'app et l'angle marketing. Le retour aux sources est très recherché en ce moment, et Tribe en est la version sociale.

### Direction visuelle
- **Inspiration** : peintures rupestres et art des grottes (Lascaux, Chauvet), mains négatives au pochoir, figures animales simples, traits tracés au doigt ou au charbon.
- **Couleurs** : tons terreux. Pistes de palette à valider :
  - Ocre rouge `#A0452E`
  - Ocre jaune `#C8963E`
  - Terre de Sienne `#8A5A3C`
  - Charbon `#2B2522`
  - Pierre claire (fond) `#EDE3D1`
  - Calcaire `#D8CBB4`
- **Textures** : grain de pierre, papier brut, contours légèrement irréguliers plutôt que des formes parfaitement géométriques.
- **Typographie** : une police de titre avec du caractère, un peu taillée ou tracée à la main, et une police de texte sobre et très lisible.
- **Logo** : pistes à explorer : une main au pochoir, un cercle de figures autour d'un feu, un symbole tracé au charbon.

### Le vocabulaire comme prolongement du concept
Le thème peut aussi nourrir les mots de l'app (à valider) :
- « Ma tribu » pour la liste de liens.
- « Laisser sa marque » pour les réactions, en écho aux mains sur les parois.
- « Le feu » ou « Autour du feu » pour le fil.
- « Les parois » pour le profil, où l'on peint ses publications.
- « Les braises » pour les stories, qui s'éteignent après 24 h.

### Principe
Le thème doit rester chaleureux et moderne, pas folklorique. L'app doit rester simple et rapide à utiliser ; l'inspiration rupestre est une couche d'identité, pas un obstacle.

## Règles fondamentales
1. **Liens mutuels** : un lien Tribe est une amitié réciproque (comme Facebook), pas un abonnement à sens unique.
2. **200 liens maximum** par personne. Pour ajouter quelqu'un quand la tribu est pleine, il faut en retirer un autre.
3. **Fil chronologique pur**, composé uniquement des publications de ta tribu. Aucun contenu recommandé dans le fil.
4. **Comptes privés par défaut** : seuls les membres de ta tribu voient ce que tu publies.
5. **Aucun contenu généré par IA** : interdit. Le mécanisme d'application reste à définir (voir Questions ouvertes).
6. **Compteurs cachés** : pas de course aux chiffres. Les réactions servent à « apposer sa marque », pas à mesurer la popularité.

## Fonctions du MVP (mobile seulement)
- **Inscription et profil** (nom d'utilisateur, photo, courte bio).
- **Trouver des gens** : recherche par nom d'utilisateur, lien d'invitation, code QR, carnet de contacts, et une section « Découverte ».
- **Demandes de lien** : envoyer, accepter, refuser, retirer. Limite de 200 appliquée côté serveur.
- **Publications** : texte, photos et vidéos (format proche de X).
- **Stories** : contenu éphémère (24 h).
- **Réactions** : plusieurs emojis, comme Facebook. Compteurs cachés.
- **Commentaires**.
- **Santé de la tribu** : une section (pas un tableau de statistiques) qui montre les personnes avec qui on interagit le moins dans les deux sens, et une notification qui propose de les retirer pour libérer de la place.
- **Signalement** : la tribu s'autogère. Au-delà d'un seuil de signalements, le contenu est retiré automatiquement. Blocage d'un utilisateur.

## Plus tard (hors MVP)
- Messages privés et discussions de groupe.
- Vérification d'identité.
- Version web.
- Modèle d'affaires (on bâtit d'abord la base d'utilisateurs).

## Public et lancement
- Démarrage avec l'entourage des fondateurs (certains ont déjà une grosse communauté).
- Croissance organique pendant le développement, puis ouverture plus large.

## Équipe
3 à 4 développeurs au départ. Projet personnel, indépendant de SuperMedic.

## Proposition de stack (à valider par l'équipe)
- **App mobile** : React Native avec Expo, en TypeScript (une seule base de code pour iOS et Android, facile à prendre en main pour une petite équipe).
- **Backend** : Supabase (Postgres, authentification, stockage de médias, temps réel), dans un compte dédié à Tribe.
- **Vidéo** : stockage Supabase au début, service spécialisé (ex. Mux ou Cloudflare Stream) si le volume grandit.
- **Qualité** : ESLint, Prettier, tests, GitHub Actions pour l'intégration continue.

## Questions ouvertes
1. **Découverte** : que montre la section Découverte sans devenir un algorithme de recommandation ? (amis d'amis ? personnes proches ? rien de « suggéré » dans le fil, seulement dans cette section ?)
2. **Anti-IA** : comment faire respecter l'interdiction ? (signalement communautaire, détection automatique, capture photo/vidéo seulement depuis l'appareil photo de l'app, métadonnées C2PA…)
3. **Signalements** : quel seuil déclenche un retrait ? Seuil absolu ou proportion de la tribu ? Possibilité d'appel ?
4. **Santé de la tribu** : sur quelle période mesure-t-on les interactions, et à quelle fréquence notifie-t-on ?
5. **Stories** : visibles par toute la tribu, ou possibilité de « cercle proche » ?
6. **Contacts** : comment protéger la vie privée lors de l'import du carnet (hachage des numéros, consentement) ?
7. **Nom** : « Tribe » est-il disponible (marque, domaine, App Store) ?
