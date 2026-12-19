# Documents légaux de Tribu

> **Statut : brouillon.** Ces textes ont été rédigés à partir du code et des décisions du projet, pas par un avocat. Ils doivent être relus par un juriste au Québec avant la publication dans les stores. Les passages marqués ⚖️ demandent une attention particulière.

| Document | Rôle | Où il sera visible |
| --- | --- | --- |
| [POLITIQUE_DE_CONFIDENTIALITE.md](POLITIQUE_DE_CONFIDENTIALITE.md) | Ce qu'on collecte, pourquoi, où, combien de temps, et les droits de chacun | Lien dans l'app (inscription + Réglages), page web, App Store Connect, Google Play Console |
| [CONDITIONS_UTILISATION.md](CONDITIONS_UTILISATION.md) | Les règles d'utilisation (tribu, contenu IA interdit, signalements) | À accepter à l'inscription, lien dans Réglages, page web |

Les textes des fiches App Store et Google Play sont dans [../stores/](../stores/README.md).

## Informations fournies par JC (2026-12-16)

| Sujet | Réponse |
| --- | --- |
| Exploitant | Jean-Christophe Roy, fondateur, **à titre personnel** (pas de société pour l'instant). Projet non commercial. |
| Titulaire des droits (copyright) | **Jean-Christophe Roy** (décidé par JC le 2026-12-19). Champ Copyright d'App Store Connect : `2026 Jean-Christophe Roy`. Fichier [LICENSE](../../LICENSE) : tous droits réservés. |
| Compte de publication Apple | Compte développeur de **9080-9351 Québec inc.** (SuperMedic), affiché comme vendeur. Conditions §12 : distributeur technique seulement, aucun droit sur l'app. Transfert possible plus tard vers un autre compte (voir [APP_STORE.md](../stores/APP_STORE.md)). |
| Contributions des codéveloppeurs | Code écrit aussi par des amis : pour que les droits soient vraiment à JC, chacun signe la [cession](CESSION_CONTRIBUTIONS.md) (une cession de droit d'auteur doit être écrite et signée, Loi sur le droit d'auteur, art. 13(4)). |
| Responsable de la protection des renseignements personnels | Jean-Christophe Roy, fondateur |
| Courriels | `soutien@matribuapp.com` (aide, signalements graves, suppression de compte) et `confidentialite@matribuapp.com` (vie privée). ⚠️ Alias à créer pour qu'ils arrivent dans une boîte lue. |
| Adresse postale | Aucune publiée (la Loi 25 n'en exige pas ; un courriel suffit). Une case postale reste possible. |
| Données | Hébergées par Supabase au Canada. Aucune vente ni exploitation des données. L'usager autorise le stockage de ses publications. |
| Âge minimum | **18 ans** |
| Entrée en vigueur | 16 décembre 2026 |

### ⚖️ Responsabilité personnelle

JC ne veut aucune responsabilité. Les conditions limitent la responsabilité autant que le droit québécois le permet, mais certaines choses ne peuvent jamais être exclues :
- le préjudice corporel ou moral causé à une personne (Code civil, art. 1474) ;
- le préjudice matériel causé par une faute intentionnelle ou lourde (art. 1474) ;
- les droits de la Loi sur la protection du consommateur, si elle s'applique.

Comme Tribu est exploitée **à titre personnel**, une réclamation viserait les biens personnels de JC. Une **société par actions** (au Québec ou au fédéral, quelques centaines de dollars) ferait de la société l'exploitante : en règle générale, seule la société répondrait de ses dettes. Une assurance responsabilité civile (cyber, médias) complète cette protection. À considérer avant d'ouvrir l'app au-delà des proches.

## Décisions produit à confirmer

Ces choix sont faits dans les brouillons ; ils se changent facilement.

1. **Âge minimum : 18 ans** (décidé par JC le 2026-12-16).
2. **Seuil de signalements : 5** (valeur actuelle dans `app_settings`). Les conditions ne citent pas le chiffre, pour pouvoir le changer sans republier.
3. **Contenu retiré par signalement** : gardé caché 90 jours (pour permettre un appel et répondre à une demande légale), puis supprimé. ⚠️ Pas encore programmé : il faut une tâche de purge.
4. **Appel d'un retrait** : par courriel au soutien. Simple et suffisant pour la bêta.
5. **Médias** : retirer les métadonnées de localisation (EXIF GPS) des photos avant l'envoi. ⚠️ Pas encore programmé : à faire à l'étape 4 (publier). La politique le promet.

## Points de conformité à ne pas oublier dans le code

| Exigence | Source | Étape |
| --- | --- | --- |
| Supprimer son compte depuis l'app, en quelques touches, avec toutes ses données | Apple 5.1.1(v), Loi 25 | 2 |
| Page web pour demander la suppression du compte sans l'app | Google Play (Data safety) | Avant la publication Android |
| Supprimer aussi les fichiers du stockage (avatars, médias) à la suppression du compte ; la base les supprime en cascade, mais pas le stockage | Politique, Loi 25 | 2 |
| Accepter les conditions et voir la politique avant de créer le compte | Apple 1.2, Loi 25 | 2 |
| Filtrer le contenu répréhensible, signaler, bloquer, coordonnées publiées, **répondre aux signalements dans un délai raisonnable** | Apple 1.2 | 8 |
| Exporter ses données (portabilité) | Loi 25 (depuis le 22 septembre 2024) | Avant le lancement public ; par courriel en bêta |
| Purger les contenus retirés après 90 jours | Politique | 8 |
| Retirer le GPS des photos | Politique | 4 |
| Consentement explicite avant l'import des contacts, numéros hachés, jamais gardés en clair | Loi 25, Apple 5.1.2 | 7 |
| Registre des incidents de confidentialité | Loi 25, art. 3.8 | Avant la bêta |
| Évaluation des facteurs relatifs à la vie privée (EFVP), pour les fournisseurs situés hors du Québec (courriel, notifications) | Loi 25, art. 17 | Avant la bêta |

### ⚖️ Note sur la modération

Le produit veut une tribu qui s'autogère, sans modérateurs. Apple exige quand même qu'on puisse **répondre aux plaintes dans un délai raisonnable** et retirer le contenu illégal (règle 1.2). Les conditions prévoient donc une adresse de soutien et un engagement à traiter les signalements graves (contenu illégal, exploitation d'enfants, images intimes sans consentement, menaces) même sans le seuil de signalements. Ça demande une personne qui lit cette boîte. Sans ça, l'app risque d'être refusée.

### ⚖️ Note sur l'EFVP et l'hébergement

La base Supabase est hébergée au Canada (projet « Tribu Canada », région Canada Central, à Montréal) depuis le 2026-12-16 : le compte, le profil, les publications, les photos et les vidéos ne quittent pas le pays. Il reste des transferts hors du Québec, plus limités : l'adresse courriel passe par Resend (États-Unis) pour l'envoi du code de connexion, et les notifications passeront par Expo et Apple. La Loi 25 (art. 17) demande une évaluation des facteurs relatifs à la vie privée pour ces transferts et une entente écrite ; les contrats de ces fournisseurs (DPA) peuvent servir d'entente, et l'EFVP est un court document interne à rédiger.
