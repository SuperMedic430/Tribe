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

L'accueil s'ouvre sur un décor peint en couches (images générées avec Nano Banana 3, dans `static/grotte/` : `ciel`, `montagne` avec l'entrée de la grotte découpée, `avant`). Le cellulaire est déjà dans l'entrée ; les oiseaux, les peintures de la paroi et le feu bougent en CSS. La section est épinglée et le défilement sert de ligne du temps : la grotte s'ouvre autour du cellulaire, qui passe devant la roche et vient vers nous (`accueil.js`, `window.tribuGrotte.rendre(p)` avec p de 0 à 1 pour dessiner un instant précis). Suivent le manifeste, la section « Pourquoi 200 » et les scènes animées. Sans JavaScript ou avec « réduire les animations », le hero reste fixe avec son texte.

Aperçu en ligne de la branche de travail : https://tribu-apercu.netlify.app (projet Netlify `tribu-apercu`, déployé à la main à partir de `web/dist`).

Les couleurs et typos viennent du kit de marque (`design/brand/tokens/tokens.json`). Le lien App Store se met dans `SITE.appStore` (`build.mjs`) dès que la fiche est publiée.

## Hébergement

GitHub Pages, gratuit, publié par `.github/workflows/site.yml` à chaque push sur `main`.

Une seule fois :
1. GitHub › Settings › Pages › Source : **GitHub Actions**.
2. Chez name.com, DNS de `matribuapp.com` :
   - 4 enregistrements `A` sur `@` : `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `CNAME` `www` → `supermedic430.github.io`
3. GitHub › Settings › Pages : domaine `matribuapp.com`, puis cocher **Enforce HTTPS** quand le certificat est prêt.
