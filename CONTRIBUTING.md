# Contribuer à Tribe

## Droits sur les contributions
Le contenu du dépôt appartient à ses auteurs (voir [LICENSE](LICENSE)). En ouvrant une pull request, tu confirmes que ton travail est original. Si le projet se donne un jour un titulaire unique, un modèle de [cession des droits](docs/legal/CESSION_CONTRIBUTIONS.md) est prêt à remplir.

## Façon de travailler
1. Une tâche = une issue GitHub.
2. Créer une branche à partir de `main` : `feat/nom-court`, `fix/nom-court` ou `docs/nom-court`.
3. Ouvrir une pull request vers `main`, avec au moins une revue d'un autre membre avant la fusion. Les PR sont fusionnées en « squash » et la branche est supprimée automatiquement.
4. Pas de push direct sur `main`.

## Messages de commit
Format court et clair, par exemple : `feat: limite de 200 liens côté serveur`.

## Langue
Documentation et discussions en français. Le code (noms de variables, fonctions) en anglais.

## Par où commencer
Les tâches sont regroupées par étape dans [docs/FEUILLE_DE_ROUTE.md](docs/FEUILLE_DE_ROUTE.md). Prends une issue du jalon en cours et assigne-la-toi.

## Design
Les couleurs, polices, espacements et icônes viennent de [design/](design/README.md). On ne met pas de valeur « en dur » dans un écran.

## Sécurité et secrets
Lis [docs/SECURITE.md](docs/SECURITE.md) avant ta première PR. Ne jamais commiter de clés API ni de fichier `.env`. Utiliser `app/.env.example` pour documenter les variables nécessaires.
