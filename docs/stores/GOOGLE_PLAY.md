# Fiche Google Play (Play Console)

Priorité plus basse : presque tout le groupe de départ est sur iPhone. Ces textes sont prêts pour quand l'app Android sera publiée.

Langue par défaut : **français (Canada) – fr-CA**.

## Fiche principale

| Champ | Valeur | Limite |
| --- | --- | --- |
| **Nom de l'app** | `Tribe : ta vraie tribu` | 30 caractères (22) |
| **Description courte** | `Les tiens, sans algorithme ni pub. Fil chronologique, 200 liens max.` | 80 caractères (68) |
| **Catégorie** | Réseaux sociaux | |
| **Tags** | Réseaux sociaux, Partage de photos | |
| **Courriel de contact** | [COURRIEL SOUTIEN] (obligatoire, public) | |
| **Site web** | [URL] | |
| **Politique de confidentialité** | [URL]/confidentialite | |

**Description complète** (4000 caractères) : reprendre celle de [APP_STORE.md](APP_STORE.md). Google interdit les emojis à répétition, les majuscules abusives et les mots comme « meilleur » ou « n° 1 » ; le texte proposé les évite.

## Classification du contenu (questionnaire IARC)

- Catégorie : Réseaux sociaux / communication.
- Les utilisateurs peuvent interagir et partager du contenu : **Oui**. Partage de position : **Non**. Achats numériques : **Non**.
- Aucun contenu violent, sexuel ou de jeux d'argent dans l'app elle-même.

## Public cible et contenu

- Tranche d'âge visée : **16 ans et plus** (ne pas cocher de tranche sous 13 ans, sinon les règles « Familles » s'appliquent). ⚖️ *À confirmer avec l'âge minimum retenu.*
- L'app n'attire pas particulièrement les enfants.

## Sécurité des données (Data safety)

**Collecte et partage**

| Question | Réponse |
| --- | --- |
| L'app collecte-t-elle des données ? | Oui |
| Partage-t-elle des données avec des tiers ? | **Non** (les fournisseurs qui traitent les données pour notre compte, comme Supabase, ne comptent pas comme un partage selon Google) |
| Données chiffrées en transit ? | Oui |
| Les personnes peuvent-elles demander la suppression ? | Oui, dans l'app et sur [URL]/supprimer-mon-compte |

**Types de données collectées** (toutes : **obligatoires** sauf indication, finalité **Fonctionnalité de l'app** et **Gestion du compte**, jamais publicité ni analyse) :

| Catégorie Google | Type | Facultatif ? | Dès |
| --- | --- | --- | --- |
| Informations personnelles | Adresse courriel | Non | v1.0 |
| Informations personnelles | Nom | Non | v1.0 |
| Informations personnelles | Identifiants d'utilisateur | Non | v1.0 |
| Photos et vidéos | Photos, Vidéos | Oui | v1.0 |
| Activité dans l'app | Autre contenu généré par l'utilisateur (textes, commentaires, bio) | Oui | v1.0 |
| Activité dans l'app | Interactions dans l'app (J'aime, liens) | Non | v1.0 |
| Contacts | Contacts | Oui | Étape 7 |
| Identifiants de l'appareil ou autres | Jeton de notifications | Oui | Étape 6 |

⚠️ Google exige une **URL web** où demander la suppression du compte sans installer l'app. Elle doit exister avant la publication.

## Autorisations Android

Déjà bloquées dans `app.json` : `SYSTEM_ALERT_WINDOW`, `READ_EXTERNAL_STORAGE`, `WRITE_EXTERNAL_STORAGE`. Celles à prévoir, à justifier dans la Play Console : caméra et micro (filmer), sélecteur de photos du système (pas d'accès complet à la galerie), notifications, contacts (étape 7).
