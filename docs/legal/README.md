# Documents légaux de Tribu

> **Statut : brouillon.** Ces textes ont été rédigés à partir du code et des décisions du projet, pas par un avocat. Ils doivent être relus par un juriste au Québec avant la publication dans les stores. Les passages marqués ⚖️ demandent une attention particulière.

| Document | Rôle | Où il sera visible |
| --- | --- | --- |
| [POLITIQUE_DE_CONFIDENTIALITE.md](POLITIQUE_DE_CONFIDENTIALITE.md) | Ce qu'on collecte, pourquoi, où, combien de temps, et les droits de chacun | Lien dans l'app (inscription + Réglages), page web, App Store Connect, Google Play Console |
| [CONDITIONS_UTILISATION.md](CONDITIONS_UTILISATION.md) | Les règles d'utilisation (tribu, contenu IA interdit, signalements) | À accepter à l'inscription, lien dans Réglages, page web |

Les textes des fiches App Store et Google Play sont dans [../stores/](../stores/README.md).

## Informations manquantes (à fournir par JC)

Chaque information manquante est écrite `[ENTRE CROCHETS]` dans les textes.

| Repère | Question | Pourquoi c'est obligatoire |
| --- | --- | --- |
| `[ENTITÉ RESPONSABLE]` | Qui exploite Tribu : une personne (JC) ou une société à créer (ex. Tribu inc.) ? | La Loi 25 et Apple exigent d'identifier l'entreprise responsable. Une société limite aussi la responsabilité personnelle des fondateurs. |
| `[ADRESSE POSTALE]` | Adresse de contact (une case postale suffit). | Recommandée par la Loi 25 pour l'exercice des droits ; demandée par Google Play pour un compte organisation. |
| `[COURRIEL VIE PRIVÉE]` | Ex. `vieprivee@<domaine>` | Contact du responsable de la protection des renseignements personnels (Loi 25, art. 3.2). |
| `[COURRIEL SOUTIEN]` | Ex. `aide@<domaine>` | Apple (règle 1.2) exige des coordonnées publiées pour joindre l'équipe. |
| `[NOM DU RESPONSABLE]` | Qui est responsable de la protection des renseignements personnels ? Par défaut, c'est la personne ayant la plus haute autorité dans l'entreprise. | Loi 25 : son titre et ses coordonnées doivent être publiés. |
| `[URL]` | Adresse web de la politique (sur le domaine à réserver). | Apple et Google exigent une URL publique, et Google exige une page web pour demander la suppression du compte. |
| `[DATE]` | Date d'entrée en vigueur. | |

## Décisions produit à confirmer

Ces choix sont faits dans les brouillons ; ils se changent facilement.

1. **Âge minimum : 16 ans** (recommandé). Sous 14 ans, la Loi 25 exige le consentement d'un parent, ce que l'app ne sait pas gérer. 16 ans laisse une marge et correspond à la cote d'âge Apple probable pour un réseau social avec contenu des utilisateurs. Alternative : 14 ans.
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
