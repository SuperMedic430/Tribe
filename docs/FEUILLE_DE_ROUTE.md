# Feuille de route

Le plan pour construire l'app, étape par étape. Chaque étape se termine par quelque chose qu'on peut ouvrir et tester sur un téléphone. Une étape = un jalon GitHub ; chaque tâche = une issue.

L'ordre vise une app utilisable entre nous le plus vite possible (s'inscrire, s'ajouter, publier, voir le fil), puis on l'enrichit.

| Étape | Contenu | Livrable |
| --- | --- | --- |
| **0. Mise au propre** | Un seul design dans `main`, vision à jour, règles de sécurité, feuille de route | Dépôt clair pour toute l'équipe |
| **1. Squelette de l'app** | Projet Expo + TypeScript strict, thème tiré des tokens, 5 onglets, client Supabase, CI | L'app s'ouvre sur un téléphone avec le look Tribe |
| **2. Inscription et profil** | Connexion, nom d'utilisateur, photo, bio, modifier le profil, supprimer son compte | Chacun peut se créer un compte |
| **3. Ma tribu** | Recherche par nom d'utilisateur, demandes de lien, liste de la tribu (x/200), retirer, bloquer | On peut former notre tribu de test |
| **4. Publier** | Bouton + : Photo, Vidéo, Texte. Appareil dans l'app, galerie, envoi des médias | On peut publier les trois types |
| **5. Le fil** | Accueil chronologique, J'aime, commentaires, publications sur les profils | **Bêta fermée entre nous** |
| **6. Notifications** | Onglet Notifications, notifications push | On sait ce qui se passe sans ouvrir l'app |
| **7. Faire grandir la tribu** | Lien d'invitation, code QR, Découverte (liens en commun), carnet de contacts | On peut inviter facilement |
| **8. Santé de la tribu et sécurité** | Section Santé de la tribu, signaler, liste des blocages | La tribu s'autogère |
| **9. Préparer le lancement** | Mode sombre, textes légaux, fiches des stores, suivi des erreurs, TestFlight | **Bêta ouverte à l'entourage** |

## Détail des étapes

### 1. Squelette de l'app
- Projet Expo dans `app/`, Expo Router, TypeScript strict, ESLint, Prettier, tests.
- Thème lu dans `design/brand/tokens/tokens.json`, polices et icônes du kit.
- Barre du bas : Accueil · Découverte · + · Notifications · Mon profil.
- Client Supabase avec la clé « publishable » seulement, session gardée dans le trousseau du téléphone.
- CI sur chaque PR : lint, types, tests, audit des dépendances, recherche de secrets.

### 2. Inscription et profil
- Écran de bienvenue, connexion sans mot de passe : code à 6 chiffres reçu par courriel (fait), puis Apple. Google viendra plus tard.
- Choix du nom d'utilisateur, nom affiché, photo, bio.
- Mon profil, modifier, se déconnecter.
- Supprimer son compte depuis l'app (exigé par l'App Store) : fonction `delete_account` dans la base.

### 3. Ma tribu
Fait :
- Découverte, version 1 : recherche par nom ou nom d'utilisateur.
- Profil d'une autre personne : demander un lien, annuler, accepter, refuser, retirer, bloquer.
- Liste « Ma tribu » avec la place restante sur 200, les demandes reçues, et un message clair quand la tribu est pleine.
- Liste des personnes bloquées dans Réglages, pour pouvoir débloquer (prévue à l'étape 8, avancée ici : sans elle un blocage ne pouvait plus être annulé).

### 4. Publier
Fait :
- Menu du + : « Photo », « Vidéo », « Texte ».
- Texte : 2000 caractères au plus.
- Photo : prise avec l'appareil du téléphone ou choisie dans la galerie, jusqu'à 10 par publication, réduite à 2048 px et sans métadonnées (pas de position GPS).
- Vidéo : 60 secondes au maximum, filmée ou importée, sans montage.
- Envoi fichier par fichier avec progression ; après un échec, « Réessayer » ne renvoie que ce qui manque.
- Mes publications apparaissent sur Mon profil.

À raffiner une fois l'app essayée sur un vrai téléphone :
- Appareil photo intégré à l'app façon Instagram (glisser vers le haut pour la galerie). Pour l'instant, l'app ouvre l'appareil photo du téléphone.
- Compression des vidéos plus poussée et envoi qui reprend au milieu d'un gros fichier.

### 5. Le fil
Fait :
- Accueil : fil chronologique de la tribu, défilement continu, tirer pour rafraîchir.
- Cartes texte, photo (à faire défiler) et vidéo.
- J'aime sans aucun compteur ; on voit seulement s'il y a des commentaires, pas combien.
- Commentaires sur l'écran de la publication ; retirer le sien, ou n'importe lequel sous sa propre publication.
- Publications sur Mon profil et sur le profil des membres de ma tribu.
- Supprimer ses propres publications (avec leurs fichiers).

### 6. Notifications
Fait :
- Table `notifications` et déclencheurs dans la base (demande de lien, lien accepté, J'aime, commentaire). Elles disparaissent avec ce qui les a causées.
- Onglet Notifications : la liste, les nouvelles mises en avant, un toucher mène au bon écran.
- Pastille sur l'onglet quand il y a du nouveau, sans chiffre ; ouvrir l'onglet l'éteint.

Reste à faire :
- Notifications push avec des préférences simples : demande un compte Expo (EAS) et un essai sur un vrai téléphone.

### 7. Faire grandir la tribu
Fait :
- Lien d'invitation personnel (`…/u/nom`) : il ouvre le profil de la personne dans l'app. Il ne donne aucun droit : il faut encore une demande, puis une acceptation.
- Écran Inviter (depuis Ma tribu et Découverte) : mon code QR, dessiné sur l'appareil, partager et copier le lien.
- Un lien ouvert avant la connexion est gardé le temps de se connecter.

Reste à faire :
- Un site (nom de domaine) pour que le lien mène au store quand l'app n'est pas installée. Tant qu'il n'existe pas, le lien est en `tribe://` et ne marche que si l'app est installée. Il suffira de renseigner `EXPO_PUBLIC_INVITE_BASE_URL` et les liens universels.
- Lecteur de code QR dans l'app (l'appareil photo du téléphone lit déjà le code) : à faire avec les essais sur téléphone.
- Découverte, version 2 : selon la décision de la question ouverte.
- Carnet de contacts : numéros hachés sur le téléphone, consentement explicite. Peut passer après le lancement.

### 8. Santé de la tribu et sécurité
Fait :
- Signaler une publication ou un commentaire. Le contenu disparaît tout de suite pour la personne qui signale ; au seuil de signalements, il est retiré pour tout le monde. L'auteur ne sait pas qui a signalé.
- Santé de la tribu, dans Ma tribu : les membres avec qui on n'a eu aucun échange depuis trois mois (liens de plus de trois mois seulement), sans aucun chiffre.
- Voir et gérer ses blocages (fait à l'étape 3, dans Réglages).

Reste à faire :
- Rappel périodique qui propose de libérer une place : à faire avec les notifications push.

### 9. Préparer le lancement
Fait :
- Mode sombre vérifié sur tous les écrans, états vides et messages d'erreur en français.
- Politique de confidentialité et conditions d'utilisation lisibles dans l'app (accueil et Réglages), sans réseau. Elles sont générées depuis `docs/legal/` (`npm run legal`) : corriger le texte là, l'app suit.
- Écran de secours en français si l'app plante.
- Profils de build `app/eas.json` (développement, aperçu interne, production).

Reste à faire, avec JC :
- Faire valider les textes légaux et remplir les informations `[ENTRE CROCHETS]` (voir `docs/legal/README.md`).
- Compte Expo (EAS) relié au compte Apple Developer : premier build, essais sur téléphone, TestFlight ; compte Google Play pour le test interne Android.
- Clé Resend dans Supabase pour les courriels de connexion, puis connexion avec Apple.
- Suivi des erreurs (un compte Sentry ou équivalent) et sauvegardes de la base (le plan gratuit de Supabase n'en fait pas).
- Nom de domaine : liens d'invitation universels, page web de la politique et de suppression de compte.
- Renommage « Tribu », animations, raffinements sur téléphone (appareil photo intégré, compression vidéo, notifications push).

## Après la soumission à l'App Store
Demandes de Jean-Christophe après son essai sur iPhone (2026-12-16) :
- Respecter l'orientation des photos et des vidéos, verticale ou horizontale ([#24](https://github.com/SuperMedic430/Tribe/issues/24)).
- Animation du menu de publication plus fluide, style « liquid glass » ([#25](https://github.com/SuperMedic430/Tribe/issues/25)).
- Profil en grille de 3 publications, puis ouverture et défilement ([#26](https://github.com/SuperMedic430/Tribe/issues/26)).

## Plus tard
- Mécanisme anti-IA.
- Vérification d'identité, version web, service vidéo spécialisé, modèle d'affaires.
