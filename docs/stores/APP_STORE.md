# Fiche App Store (App Store Connect)

Langue principale : **français (Canada)**. Une version anglaise (English, Canada) est proposée en bas pour plus tard.

Les limites de longueur viennent d'App Store Connect ; chaque texte ci-dessous les respecte.

## Informations de l'app

| Champ | Valeur | Limite |
| --- | --- | --- |
| **Nom** | `Tribe : ta vraie tribu` | 30 caractères (22) |
| **Sous-titre** | `Ta tribu, 200 personnes max` | 30 caractères (27) |
| **Catégorie principale** | Réseaux sociaux | |
| **Catégorie secondaire** | Photo et vidéo | |
| **Nom sous l'icône** | `Tribe` (réglé dans `app.json`, indépendant du nom dans le store) | |
| **Prix** | Gratuit | |
| **URL de soutien** | [URL]/aide | |
| **URL de confidentialité** | [URL]/confidentialite | |
| **Copyright** | © 2027 [ENTITÉ RESPONSABLE] | |

Le nom « Tribe » seul est déjà utilisé par une autre app de réseau social dans l'App Store ; voir [NOM.md](NOM.md) pour les autres options.

## Texte promotionnel (170 caractères, modifiable sans nouvelle version)

> Les tiens, sans algorithme ni pub. Un fil chronologique, des comptes privés et 200 liens max.

## Description (4000 caractères)

> Tribe, c'est le réseau social de tes vraies personnes.
>
> Pendant des dizaines de milliers d'années, l'humain a vécu en petits groupes où chacun connaissait chacun. Les chercheurs estiment qu'on ne peut entretenir qu'environ 150 à 200 relations qui comptent vraiment. Tribe part de cette idée : ta tribu compte 200 personnes au maximum. Pas une de plus.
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
> Retrouve tes proches par leur nom d'utilisateur, un lien d'invitation ou un code QR.
>
> Tribe est réservée aux 16 ans et plus.
>
> Conditions d'utilisation : [URL]/conditions
> Politique de confidentialité : [URL]/confidentialite

⚠️ Ne décrire que des fonctions présentes dans la version soumise (règle 2.3.1). Avant la première soumission, retirer « santé de ta tribu », « lien d'invitation » ou « code QR » s'ils ne sont pas encore livrés.

## Mots-clés (100 octets, séparés par des virgules, sans espace après la virgule)

```
amis,proches,famille,privé,cercle,partage,photos,vidéos,chronologique,sans pub,communauté,réseau
```

(100 octets ; les mots déjà dans le nom et le sous-titre, comme « tribu », sont inutiles ici.)

## Nouveautés de la version 1.0

> Première version de Tribe. Bienvenue dans ta tribu.

## Cote d'âge

Questionnaire d'App Store Connect, réponses proposées :
- Contenu généré par les utilisateurs : **Oui**. Messagerie et chat : **Non** (pas de messages privés). Contenu non restreint du web : **Non**.
- Contrôles : signalement, blocage, comptes privés.
- Violence, sexualité, drogues, jeux d'argent, etc. : **Aucun** dans le contenu de l'app elle-même.

Cote attendue : **16+**, cohérente avec l'âge minimum des conditions. ⚖️ *À confirmer avec l'âge minimum retenu.*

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

## Notes pour l'équipe de révision (App Review Information)

> Tribe est un réseau social privé : chaque personne voit seulement les publications de ses liens mutuels (200 au maximum). Compte de démonstration : [COURRIEL DÉMO] (code de connexion : [MÉTHODE]). Ce compte a déjà une petite tribu et des publications.
>
> Contenu des utilisateurs (règle 1.2) : signalement de chaque publication et commentaire (menu « … » > Signaler), blocage depuis le profil, retrait automatique après plusieurs signalements, et adresse de soutien [COURRIEL SOUTIEN] traitée par l'équipe. Les conditions d'utilisation sont acceptées à l'inscription.
>
> Suppression du compte : Mon profil > Réglages > Supprimer mon compte.

## Version anglaise (plus tard)

| Champ | Valeur |
| --- | --- |
| Nom | `Tribe: your real tribe` (23) |
| Sous-titre | `Your tribe, 200 people max` (26) |
| Texte promotionnel | Your people, no algorithm, no ads. A chronological feed, private accounts and 200 connections max. |
| Mots-clés | `friends,family,private,social network,close friends,photos,videos,chronological,no ads,circle,dunbar` (100) |
