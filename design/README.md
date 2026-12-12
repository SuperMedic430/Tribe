# Design de Tribe

Le design se dessine dans **Claude Design** et une copie est gardée ici, pour que l'équipe le relise par PR et que l'app parte des mêmes valeurs.

| Où | Quoi |
| --- | --- |
| [Design system dans Claude Design](https://claude.ai/artifact/K8e6RTAhECDWTaJ6piYmLK) | Couleurs, typographie, espacements, rayons, figures et grain de pierre |
| [Maquette dans Claude Design](https://claude.ai/artifact/Vth25k5p3ex1cVm5Mnh3eb) | 8 écrans cliquables (bouton Play) |
| `systeme/` | Copie du design system : guide de marque, `tokens.json`, figures |
| `maquette/` | Copie des écrans de la maquette (sources Claude Design) |

Les liens Claude Design ne s'ouvrent que pour les personnes avec qui ils ont été partagés.

## Quelle copie fait foi

- **`systeme/tokens.json` fait foi pour le code.** Le thème de l'app (couleurs, polices, espacements, rayons) en sera tiré. Un changement de valeur passe par une PR qui modifie ce fichier.
- **Claude Design sert à explorer et dessiner.** Quand un changement est retenu, on met la copie d'ici à jour par une PR.

## La maquette

Les fichiers `maquette/*.dc.html` sont les sources des écrans dans Claude Design. Ils ne s'ouvrent pas seuls dans un navigateur : pour les voir, utiliser le lien de la maquette.

| Écran | Fichier |
| --- | --- |
| Accueil | `Main.dc.html` |
| Autour du feu (fil) | `Feu.dc.html` |
| Ma tribu (liens, demandes, santé de la tribu) | `Tribu.dc.html` |
| Découverte (amis d'amis) | `Decouverte.dc.html` |
| Mes parois (profil) | `Parois.dc.html` |
| Publier (photo ou vidéo) | `Publier.dc.html` |
| Commentaires | `Commentaires.dc.html` |
| Mon compte | `Compte.dc.html` |

Les noms, publications et emplacements de photo sont des exemples. L'emplacement « Logo » attend le logo en cours de dessin.

## Choix de produit faits dans la maquette

- **Pas de stories.** Une publication est une photo ou une vidéo, avec un message facultatif, prise dans l'app.
- **Découverte** : seulement les amis d'amis, en ordre alphabétique, avec la raison affichée, jamais dans le fil.
- **Réactions** : « laisser sa marque » (une main), sans aucun compteur.

## À valider en équipe

- Vidéo limitée à 60 secondes.
- Photos et vidéos prises uniquement avec l'appareil photo de l'app (piste anti-IA).
- Fréquence des notifications de la santé de la tribu.
- Titres en clair (« Mes publications ») ou vocabulaire rupestre (« Ce que j'ai peint »).
- Palette et polices : pistes de `docs/VISION.md`, encore provisoires.
