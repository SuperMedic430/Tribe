# Site web de Tribu (matribuapp.com)

Page d'accueil avec les liens de téléchargement, plus les pages que les stores exigent :

| Page | Source |
| --- | --- |
| `/` | `accueil.mjs` (contenu), `static/accueil.css` et `static/accueil.js` (animations) |
| `/aide/` (et `/soutien/`, `/supprimer-compte/`) | `build.mjs` : contact, suppression du compte sans l'app (Google Play), signalement |
| `/confidentialite/` | `docs/legal/POLITIQUE_DE_CONFIDENTIALITE.md` |
| `/conditions/` | `docs/legal/CONDITIONS_UTILISATION.md` |

Aucune dépendance. Pour construire et regarder en local :

```sh
node web/build.mjs
npx serve web/dist
```

L'accueil s'ouvre sur la sortie de la grotte (couches de roche en SVG, pilotées par `accueil.js`), puis présente le concept en scènes animées qui démarrent au défilement. Tout est dessiné à partir du kit de marque, sans image ni dépendance. Sans JavaScript ou avec « réduire les animations », la page s'affiche dans son état final.

Les couleurs et typos viennent du kit de marque (`design/brand/tokens/tokens.json`). Le lien App Store se met dans `SITE.appStore` (`build.mjs`) dès que la fiche est publiée.

## Hébergement

GitHub Pages, gratuit, publié par `.github/workflows/site.yml` à chaque push sur `main`.

Une seule fois :
1. GitHub › Settings › Pages › Source : **GitHub Actions**.
2. Chez name.com, DNS de `matribuapp.com` :
   - 4 enregistrements `A` sur `@` : `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `CNAME` `www` → `supermedic430.github.io`
3. GitHub › Settings › Pages : domaine `matribuapp.com`, puis cocher **Enforce HTTPS** quand le certificat est prêt.
