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
L'identité est arrêtée et vit dans [design/](../design/README.md) : c'est la seule source pour le logo, les icônes, les couleurs et les typos.
- **Inspiration** : peintures rupestres et art des grottes (Lascaux, Chauvet), figures simples, traits tracés au pinceau ou au charbon.
- **Logo** : « T·ribe » en minuscules peintes. Le T est une personne aux bras ouverts ; sa tête est le seul point ocre rouge.
- **Couleurs** : pigments terreux (ocre rouge, ocre jaune, terre de Sienne, charbon, pierre, kaolin) avec un contraste élevé : texte charbon `#1F1A17` sur fond `#F3EBDD`. Mode sombre prévu.
- **Typographie** : Caveat Brush pour les moments forts, Bricolage Grotesque pour les titres, Inter pour le texte.
- **Icônes** : 18 icônes peintes à la main.

### Le vocabulaire
Des mots simples d'abord. L'app dit « Accueil », « Découverte », « Notifications », « Mon profil », « Ma tribu », « J'aime », « Commenter ». Le thème rupestre passe par le dessin (la grotte, le + peint, la paroi), pas par un jargon à apprendre.

### Principe
Le thème doit rester chaleureux et moderne, pas folklorique. L'app doit rester simple et rapide à utiliser ; l'inspiration rupestre est une couche d'identité, pas un obstacle.

## Règles fondamentales
1. **Liens mutuels** : un lien Tribe est une amitié réciproque (comme Facebook), pas un abonnement à sens unique.
2. **200 liens maximum** par personne. Pour ajouter quelqu'un quand la tribu est pleine, il faut en retirer un autre.
3. **Fil chronologique pur**, composé uniquement des publications de ta tribu. Aucun contenu recommandé dans le fil.
4. **Comptes privés par défaut** : seuls les membres de ta tribu voient ce que tu publies.
5. **Aucun contenu généré par IA** : interdit. Le mécanisme d'application reste à définir (voir Questions ouvertes).
6. **Compteurs cachés** : pas de course aux chiffres. Personne ne voit combien de J'aime reçoit une publication, sauf son auteur.

## Fonctions du MVP (mobile seulement)
- **Inscription et profil** (nom d'utilisateur, photo, courte bio).
- **Trouver des gens** : onglet Découverte (recherche par nom d'utilisateur), lien d'invitation, code QR, carnet de contacts.
- **Demandes de lien** : envoyer, accepter, refuser, retirer. Limite de 200 appliquée côté serveur.
- **Publications** : texte, photos et vidéos (format proche de X), créées depuis le bouton + : « Photo », « Vidéo », « Texte ».
- **J'aime** : un seul bouton, sans compteur public.
- **Commentaires**.
- **Notifications** : demandes de lien, liens acceptés, J'aime, commentaires.
- **Santé de la tribu** : une section (pas un tableau de statistiques) qui montre les personnes avec qui on interagit le moins dans les deux sens, et une notification qui propose de les retirer pour libérer de la place.
- **Signalement** : la tribu s'autogère. Au-delà d'un seuil de signalements, le contenu est retiré automatiquement. Blocage d'un utilisateur.

## Navigation
Cinq onglets dans la barre du bas : Accueil · Découverte · + · Notifications · Mon profil. Le logo est centré en haut de l'accueil et disparaît au défilement.

## Volontairement hors du produit
Décision du 2026-12-12, pour garder l'app la plus simple possible :
- Pas de stories.
- Pas de messages privés ni de discussions de groupe.
- Pas de réactions multiples : un seul « J'aime ».

## Plus tard (hors MVP)
- Vérification d'identité.
- Version web.
- Modèle d'affaires (on bâtit d'abord la base d'utilisateurs).

## Public et lancement
- Démarrage avec l'entourage des fondateurs (certains ont déjà une grosse communauté).
- Croissance organique pendant le développement, puis ouverture plus large.

## Équipe
3 à 4 développeurs au départ. Projet personnel, indépendant de SuperMedic.

## Stack
- **App mobile** : React Native avec Expo, en TypeScript (une seule base de code pour iOS et Android).
- **Backend** : Supabase (Postgres, authentification, stockage de médias, temps réel), dans une organisation dédiée à Tribe. Voir [BASE_DE_DONNEES.md](BASE_DE_DONNEES.md).
- **Vidéo** : stockage Supabase au début, service spécialisé (ex. Mux ou Cloudflare Stream) si le volume grandit.
- **Qualité et sécurité** : voir [SECURITE.md](SECURITE.md).

Le plan de développement, étape par étape, est dans [FEUILLE_DE_ROUTE.md](FEUILLE_DE_ROUTE.md).

## Questions ouvertes
1. **Découverte** : au-delà de la recherche, que montre-t-elle sans devenir un algorithme de recommandation ? Piste : les personnes avec qui on a au moins deux liens en commun, en ordre alphabétique, jamais dans le fil.
2. **Anti-IA** : comment faire respecter l'interdiction ? (signalement communautaire, capture photo/vidéo seulement depuis l'appareil de l'app, métadonnées C2PA…)
3. **Signalements** : le seuil est de 5 pour l'instant. Seuil absolu ou proportion de la tribu ? Possibilité d'appel ?
4. **Santé de la tribu** : mesurée sur 90 jours pour l'instant. À quelle fréquence notifie-t-on ?
5. **Vidéo** : 60 secondes au maximum, filmée dans l'app ou importée (décidé le 2026-12-16).
6. **Connexion** : code par courriel sans mot de passe et Apple ; Google plus tard (décidé le 2026-12-16).
7. **Contacts** : comment protéger la vie privée lors de l'import du carnet (hachage des numéros, consentement) ?
8. **Nom** : l'app s'appellera « Tribu » (décidé le 2026-12-16) ; voir [stores/NOM.md](stores/NOM.md).
