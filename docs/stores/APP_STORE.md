# Fiche App Store (App Store Connect)

Langue principale : **français (Canada)**. Une version anglaise (English, Canada) est proposée en bas pour plus tard.

Les limites de longueur viennent d'App Store Connect ; chaque texte ci-dessous les respecte.

## Informations de l'app

| Champ | Valeur | Limite |
| --- | --- | --- |
| **Nom** | `Ma Tribu` | 30 caractères (8) |
| **Sous-titre** | `200 proches, pas d'algorithme` | 30 caractères (29) |
| **Catégorie principale** | Réseaux sociaux | |
| **Catégorie secondaire** | Photo et vidéo | |
| **Nom sous l'icône** | `Tribu` (à régler dans `app.json`, indépendant du nom dans le store) | |
| **Prix** | Gratuit | |
| **URL de soutien** | https://matribuapp.com/aide | |
| **URL marketing** | https://matribuapp.com | |
| **URL de confidentialité** | https://matribuapp.com/confidentialite | |
| **Copyright** | `2026 Jean-Christophe Roy` (Apple affiche le ©). À son nom même si l'app est publiée par le compte développeur de 9080-9351 Québec inc. (décidé par JC le 2026-12-19) ; concorde avec [LICENSE](../../LICENSE) et les conditions §5 et §12. | |

Le nom « Tribu » seul est déjà utilisé dans l'App Store ; voir [NOM.md](NOM.md).

## Texte promotionnel (170 caractères, modifiable sans nouvelle version)

> Les tiens, sans algorithme ni pub. Un fil chronologique, des comptes privés et 200 liens max.

## Description (4000 caractères)

> Tribu, c'est le réseau social de tes vraies personnes.
>
> Pendant des dizaines de milliers d'années, l'humain a vécu en petits groupes où chacun connaissait chacun. Les chercheurs estiment qu'on ne peut entretenir qu'environ 150 à 200 relations qui comptent vraiment. Tribu part de cette idée : ta tribu compte 200 personnes au maximum. Pas une de plus.
>
> UN FIL QUI TE RESSEMBLE
> • Seulement les publications de ta tribu, de la plus récente à la plus ancienne.
> • Aucun algorithme, aucune recommandation, aucune publicité.
> • Tu sais quand tu as tout vu.
>
> DES LIENS RÉELS
> • Un lien, c'est une amitié réciproque : les deux personnes acceptent.
> • 200 liens au maximum. Pour ajouter quelqu'un quand ta tribu est pleine, tu fais de la place.
> • La santé de ta tribu te montre doucement les liens qui se sont éteints.
>
> PRIVÉ PAR DÉFAUT
> • Tous les comptes sont privés : seule ta tribu voit ce que tu publies.
> • Les compteurs sont cachés : personne ne compte tes J'aime à part toi.
> • Pas de pistage, pas de vente de données.
>
> DU VRAI, PAS DU FABRIQUÉ
> • Le contenu généré par intelligence artificielle est interdit.
> • Photos, vidéos de 60 secondes max et textes, filmés et écrits par de vraies personnes.
>
> SIMPLE
> • Publie une photo, une vidéo ou un texte en deux touches.
> • J'aime et commentaires. C'est tout.
>
> UNE TRIBU QUI S'AUTOGÈRE
> • Signale un contenu : après plusieurs signalements, il est retiré automatiquement.
> • Bloque une personne en un geste.
>
> Retrouve tes proches par leur nom d'utilisateur, ou montre-leur ton code d'invitation.
>
> Tribu est sur invitation pour l'instant : il faut avoir été invité par courriel pour ouvrir un compte.
>
> Tribu est réservée aux 18 ans et plus.
>
> Conditions d'utilisation : https://matribuapp.com/conditions
> Politique de confidentialité : https://matribuapp.com/confidentialite

Chaque fonction décrite existe dans la version soumise (règle 2.3.1), vérifié le 2026-12-16 : fil chronologique, liens réciproques, plafond de 200, santé de la tribu, comptes privés, J'aime sans compteur public, signalement avec retrait automatique (seuil de 5), blocage, code QR d'invitation.

## Mots-clés (100 octets, séparés par des virgules, sans espace après la virgule)

```
amis,famille,privé,cercle,partage,photos,vidéos,chronologique,sans pub,communauté,réseau,tribe
```

(100 octets ; les mots déjà dans le nom et le sous-titre, comme « tribu » ou « proches », sont inutiles ici.)

## Nouveautés de la version 1.0

> Première version de Tribu. Bienvenue dans ta tribu.

Numéro de version : celui de `app/app.json`. Il passe à **`1.0.0`** pour la soumission à l'App Store (Apple refuse ce qui ressemble à une bêta ; `runtimeVersion` suit la version, donc nouveau build et mises à jour EAS pour le runtime 1.0.0). Le numéro de build est géré par EAS.

## Cote d'âge : 18+

Dans App Store Connect : **Informations sur l'app > Cote d'âge > Modifier**. Réponses à donner :

| Étape du questionnaire | Réponse |
| --- | --- |
| Contrôles et fonctions dans l'app | Cocher **Contenu généré par les utilisateurs** et **Réseau social**. Ne pas cocher la messagerie (aucun message privé), ni la publicité, ni l'accès web non restreint. |
| Contrôles offerts | Signalement, blocage, comptes privés. Pas de contrôle parental (l'app est réservée aux adultes). |
| Violence, sexualité et nudité, grossièretés, drogues et alcool, horreur, thèmes matures, contenu médical | **Aucun** partout : l'app elle-même n'en contient pas et les conditions les interdisent. |
| Jeux de hasard, concours, coffres à butin | **Non** |
| Informations supplémentaires > **Remplacer par une cote plus élevée** | Choisir **18+** |

Le questionnaire seul donnerait une cote plus basse. Le remplacement à 18+ aligne la fiche sur les conditions d'utilisation (18 ans ou plus, décidé par JC le 2026-12-16) et sur l'écran d'accueil de l'app, où la personne confirme avoir 18 ans.

## Confidentialité de l'app (étiquettes Apple)

**Suivi (tracking)** : **Non**. Aucune donnée n'est utilisée pour suivre la personne entre les apps ou les sites d'autres entreprises. Pas de demande ATT.

**Données liées à l'utilisateur**, toutes pour la finalité **Fonctionnalité de l'app** uniquement :

| Catégorie Apple | Type | Pourquoi | Dès |
| --- | --- | --- | --- |
| Coordonnées | Adresse courriel | Connexion et compte | v1.0 |
| Coordonnées | Nom | Nom affiché du profil | v1.0 |
| Contenu de l'utilisateur | Photos ou vidéos | Publications, photo de profil | v1.0 |
| Contenu de l'utilisateur | Autre contenu de l'utilisateur | Textes, commentaires, bio, J'aime, signalements | v1.0 |
| Identifiants | Identifiant d'utilisateur | Identifiant du compte | v1.0 |
| Contacts | Contacts | Retrouver ses proches (facultatif, empreintes) | Étape 7 |

**Données non collectées** : santé, finances, localisation, informations sensibles, historique de navigation et de recherche, achats, données d'utilisation à des fins d'analyse, diagnostics.

⚠️ À mettre à jour si on ajoute un outil de rapports de plantage (ex. Sentry : « Diagnostics > Données de plantage », non liées à l'utilisateur si configuré ainsi).

**Manifeste de confidentialité** (`PrivacyInfo.xcprivacy`) : Expo le génère ; il faut y déclarer les mêmes types de données et les « API à justification requise » utilisées par les bibliothèques. À vérifier au premier build EAS.

## Informations pour la révision (App Review Information)

| Champ | Valeur |
| --- | --- |
| Connexion requise | Oui |
| Nom d'utilisateur | `demo@matribuapp.com` |
| Mot de passe | Celui que JC a choisi en créant le compte dans Supabase. Il ne s'écrit **que** dans ce champ d'App Store Connect, jamais dans le dépôt ni dans une conversation. |
| Personne-ressource | JC (prénom, nom, téléphone, courriel) |

Notes (en anglais, la révision se fait en anglais) :

> Ma Tribu ("Tribu") is a private social network for adults (18+). Each person only sees posts from their mutual connections, capped at 200. There is no public content, no recommendation feed, no ads, no in-app purchases and no private messaging.
>
> INVITATION ONLY: during this first phase, accounts are created by the Tribu team for invited people only. There is no self-service sign-up in the app, and no account creation, payment or sign-up flow outside the app either. The App Store description says so. Please use the demo account below.
>
> SIGN IN: invited people sign in with a 6-digit code sent to their email. For review, enter the demo email above on the email screen; the next screen then asks for the demo password instead of a code. The demo account already has a small tribe and a few posts.
>
> USER-GENERATED CONTENT (Guideline 1.2):
> - Terms of use are accepted on the first screen, where the person also confirms being 18 or older. They prohibit objectionable content.
> - Report: every post and comment has a "Signaler" button. Reported content is hidden from the reporter at once and removed automatically after 5 reports.
> - Block: open a profile, then "Bloquer". The blocked person disappears from the feed and can no longer see or contact the user.
> - Reports and urgent requests are also handled at soutien@matribuapp.com within 24 hours.
>
> ACCOUNT DELETION (Guideline 5.1.1): Mon profil > gear icon (Réglages) > "Supprimer mon compte". Deletion is immediate and permanent.
>
> PRIVACY: data is hosted in Canada (Supabase, ca-central-1). No tracking, no third-party analytics or advertising SDKs.
>
> UNLISTED DISTRIBUTION: this app is intended for unlisted distribution. It is meant for a limited audience (the invited members of a private group of friends and family), who receive the direct App Store link together with their invitation. We are submitting an unlisted app distribution request for it.

## Autres réponses demandées par App Store Connect

| Question | Réponse |
| --- | --- |
| Droits sur le contenu : l'app contient-elle du contenu de tiers ? | Non (seulement le contenu des membres) |
| Chiffrement (export compliance) | Aucun chiffrement non exempté. Déjà déclaré dans `app.json` (`usesNonExemptEncryption: false`). |
| Identifiant publicitaire (IDFA) | Non |
| Achats intégrés | Aucun |
| Disponibilité | **Canada seulement** pour commencer |
| Méthode de distribution | **App non répertoriée** (décidé par JC le 2026-12-19) : invisible dans la recherche, les catégories et les classements ; installable seulement par le lien direct. Si Apple refuse la demande, repli sur une publication publique. |
| Prix | Gratuit |
| Publication après approbation | Manuelle, pour choisir le moment |

## Captures d'écran

Générées par Claude à partir de l'app, avec les publications et photos du compte démo (choix de JC le 2026-12-19), fichiers dans le projet : `tribe/app-store/captures/`.

| Format | Taille | Statut Apple |
| --- | --- | --- |
| iPhone 6,3 po | 1206 × 2622 | Requis |
| iPhone 6,9 po | 1320 × 2868 | Facultatif |
| iPhone Duo, écran extérieur | 1398 × 2034 | Facultatif (requis à partir d'avril 2027) |

Ordre et titres :

1. **Ta tribu. 200 personnes, pas plus.** (le fil)
2. **Un profil simple. Tes publications d'abord.** (Mon profil)
3. **Photo, vidéo ou texte. En deux touches.** (menu de publication)
4. **Prends soin des liens qui comptent.** (Ma tribu et santé de la tribu)
5. **Invite les tiens, un à la fois.** (code d'invitation)

Pas d'iPad : l'app est réservée à l'iPhone (`supportsTablet: false`).

## Compte de démonstration : mise en place

1. JC crée l'utilisateur `demo@matribuapp.com` avec un mot de passe dans Supabase (projet Tribu Canada, Authentication > Users > Add user, « Auto Confirm User » coché).
2. Variable EAS `EXPO_PUBLIC_DEMO_EMAIL=demo@matribuapp.com` (environnement production), puis build.
3. Dans l'app, se connecter avec ce compte, remplir le profil, le lier à un ou deux vrais comptes et publier trois ou quatre publications, pour que la révision voie un fil vivant.

## Distribution non répertoriée : marche à suivre

Source : [Apple, distribution des apps non répertoriées](https://developer.apple.com/fr/support/unlisted-app-distribution/).

1. Soumettre la version 1.0.0 à App Review avec le paragraphe « UNLISTED DISTRIBUTION » dans les notes ci-dessus.
2. Envoyer la demande par le formulaire d'Apple : https://developer.apple.com/contact/request/unlisted-app/ (nom de l'app, Apple ID de l'app `6848337678`, public visé : groupe privé d'amis et de proches, sur invitation).
3. Une fois acceptée, **Tarifs et disponibilité** affiche « App non répertoriée » pour toutes les versions suivantes, avec un lien direct à envoyer aux invités.
4. Apple refuse les bêtas et les préversions en distribution non répertoriée : la version publiée doit être finale.

## Transférer l'app vers un autre compte (plus tard)

Sources : [critères](https://developer.apple.com/help/app-store-connect/transfer-an-app/app-transfer-criteria), [aperçu](https://developer.apple.com/help/app-store-connect/transfer-an-app/overview-of-app-transfer).

- Possible seulement après la sortie d'au moins une version sur l'App Store, sans version en attente ou en révision.
- Avant le transfert : désactiver TestFlight, retirer tous les builds et testeurs, effacer les infos de test de chaque langue.
- Suivent l'app : bundle ID `ca.tribe.app`, avis et notes, disponibilité, mises à jour pour les usagers.
- Le compte receveur crée ses propres certificats EAS. La session Supabase est gardée dans le trousseau (expo-secure-store), lié à l'équipe Apple : chaque usager se reconnecte une fois après la première mise à jour publiée par le nouveau compte.

## Version anglaise (plus tard)

| Champ | Valeur |
| --- | --- |
| Nom | `Ma Tribu` (8) |
| Sous-titre | `Your tribe, 200 people max` (26) |
| Texte promotionnel | Your people, no algorithm, no ads. A chronological feed, private accounts and 200 connections max. |
| Mots-clés | `friends,family,private,social network,close friends,photos,videos,chronological,no ads,circle,dunbar` (100) |
