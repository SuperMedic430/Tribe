// Page d'accueil de Tribu : la sortie de la grotte, puis le concept en scènes animées.
//
// Tout est dessiné en SVG à partir du kit de marque (design/brand/) : aucune image,
// aucune dépendance. L'animation vit dans static/accueil.js, le style dans static/accueil.css.

/** Générateur pseudo-aléatoire à graine fixe : le site se construit toujours pareil. */
function hasard(graine) {
  let a = graine;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CX = 800;
const CY = 560;
const f = (n) => Math.round(n * 10) / 10;

/** Bouche de grotte : une arche irrégulière autour de (CX, CY), au sol aplati. */
function bouche(rayon, graine) {
  const alea = hasard(graine);
  const n = 30;
  const points = [];
  for (let i = 0; i < n; i++) {
    const angle = (i / n) * Math.PI * 2;
    const bruit = 0.86 + alea() * 0.28;
    const x = CX + Math.cos(angle) * rayon * 0.88 * bruit;
    let y = CY + Math.sin(angle) * rayon * 1.06 * bruit;
    const sol = CY + rayon * (0.66 + alea() * 0.05);
    if (y > sol) y = sol;
    points.push([x, y]);
  }
  // Courbes passant par les milieux : un contour de roche, sans angles durs.
  const milieu = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const depart = milieu(points[n - 1], points[0]);
  let d = `M${f(depart[0])} ${f(depart[1])}`;
  for (let i = 0; i < n; i++) {
    const m = milieu(points[i], points[(i + 1) % n]);
    d += ` Q${f(points[i][0])} ${f(points[i][1])} ${f(m[0])} ${f(m[1])}`;
  }
  return d + ' Z';
}

const paroi = (rayon, graine) => `M-400 -400 H2000 V1400 H-400 Z ${bouche(rayon, graine)}`;

/** Le T humain du logo, en petit, pour les peintures et les scènes. */
const humain = (x, y, taille, classe = '') =>
  `<use href="#humain" x="${f(x - taille * 0.4)}" y="${f(y - taille * 0.5)}" width="${f(taille * 0.8)}" height="${taille}"${classe ? ` class="${classe}"` : ''}/>`;

/** Main peinte (reprise de l'icône « Mon profil »). */
const main = (x, y, taille, rotation) =>
  `<g transform="translate(${x} ${y}) rotate(${rotation}) scale(${taille}) translate(-50 -62)"><rect x="26" y="52" width="48" height="50" rx="20"/><rect x="28" y="14" width="11" height="48" rx="5.5" transform="rotate(-6 33 60)"/><rect x="41" y="6" width="11" height="54" rx="5.5"/><rect x="54" y="12" width="11" height="50" rx="5.5" transform="rotate(5 59 60)"/><rect x="64" y="28" width="10" height="38" rx="5" transform="rotate(14 69 64)"/><rect x="24" y="52" width="11" height="38" rx="5.5" transform="rotate(-38 29 88)"/></g>`;

function peinturesMilieu() {
  return `<g class="peint ocre-rouge">${main(430, 330, 0.75, -14)}${main(1210, 300, 0.6, 12)}${main(1120, 800, 0.55, 150)}</g>
<g class="peint ocre-jaune">${main(520, 250, 0.55, 8)}${main(390, 760, 0.6, -160)}</g>
<g class="trait ocre-jaune"><path d="M1180 520 c20 -26 54 -8 44 20 c-8 22 -40 22 -44 0 c-2 -30 30 -52 62 -40 c36 14 40 62 10 84"/></g>
<g class="trait ocre-rouge"><path d="M330 520 l22 -26 l22 26 l22 -26 l22 26 l22 -26"/></g>`;
}

function peinturesDevant() {
  const tribu = [
    [200, 420, 74], [262, 432, 60], [316, 424, 68], [372, 436, 50],
    [1290, 640, 66], [1350, 652, 52], [1404, 644, 62],
  ]
    .map(([x, y, t], i) => humain(x, y, t, i % 3 === 1 ? 'tete-jaune' : ''))
    .join('');
  const points = Array.from({ length: 9 }, (_, i) => `<circle cx="${1240 + i * 26}" cy="${250 + Math.round(Math.sin(i * 0.9) * 10)}" r="7"/>`).join('');
  return `<g class="peint-humains">${tribu}</g>
<g class="peint ocre-rouge">${points}${main(160, 740, 0.9, -20)}</g>
<g class="trait ocre-jaune"><path d="M1180 380 c40 -30 90 -34 132 -18 c20 8 34 26 42 46 l-12 2 c6 16 6 34 4 52 l-14 -34 c-30 8 -70 8 -100 0 l-10 34 c-6 -18 -8 -34 -4 -52 c-14 -6 -26 -16 -38 -30 z"/></g>`;
}

const ICONES = {
  accueil: '<path d="M5 54 C9 30 19 12 32 10 C45 12 55 30 59 54"/><path d="M19 54 C21 40 25 31 32 29 C39 31 43 40 45 54"/><path class="plein-accent" d="M32 40 C36 44 37 48 35 51 C34 53 30 53 29 51 C27 48 28 44 32 40 Z"/><path d="M3 55 L61 55"/>',
  decouverte: '<ellipse class="plein" cx="22" cy="40" rx="7" ry="11" transform="rotate(-10 22 40)"/><ellipse class="plein" cx="42" cy="28" rx="7" ry="11" transform="rotate(10 42 28)"/><circle class="plein-accent" cx="22" cy="24" r="2.6"/><circle class="plein-accent" cx="42" cy="12" r="2.6"/>',
  creer: '<path d="M33 10 C31 24 34 40 31 54 M10 33 C24 30 40 34 54 31" stroke-width="7"/>',
  jaime: '<path d="M32 53 C32 53 9 41 7 26 C5 14 22 7 32 20 C42 7 59 14 57 26 C55 41 32 53 32 53 Z"/>',
  moi: '<path d="M32 8 C46 8 56 19 56 32 C56 46 45 56 32 56 C18 56 8 45 8 32 C8 18 19 8 32 8 Z"/>',
  commenter: '<path d="M12 14 L52 14 L52 40 L28 40 L16 52 L18 40 L12 40 Z"/>',
  photo: '<path d="M10 18 L54 18 L54 50 L10 50 Z"/><circle class="plein-jaune" cx="32" cy="34" r="8"/><path d="M22 11 L42 11"/>',
  video: '<path d="M7 19 C18 18 30 18 42 19 L42 47 C30 48 18 48 7 47 Z"/><path d="M42 29 L57 21 L57 45 L42 37"/><circle class="plein-accent" cx="16" cy="27" r="3.5"/>',
  texte: '<path d="M9 16 L41 16 M9 27 L35 27 M9 38 L27 38"/><path d="M33 54 L53 30"/>',
};
const icone = (nom, classe = '') => `<svg class="ico ${classe}" viewBox="0 0 64 64" aria-hidden="true">${ICONES[nom]}</svg>`;

const FLAMME = 'M32 6 C44 20 50 32 44 46 C40 56 24 56 20 46 C14 32 22 22 32 6 Z';

function sceneDeuxCents() {
  const alea = hasard(200);
  const anneaux = [[20, 62], [32, 92], [42, 122], [50, 152], [56, 182]];
  const teintes = ['p-rouge', 'p-jaune', 'p-sienne', 'p-charbon', 'p-rouge', 'p-jaune', 'p-braise'];
  let i = 0;
  let points = '';
  for (const [nombre, rayon] of anneaux) {
    const decalage = alea() * Math.PI;
    for (let k = 0; k < nombre; k++) {
      const angle = decalage + (k / nombre) * Math.PI * 2;
      const r = rayon + (alea() - 0.5) * 7;
      const x = 200 + Math.cos(angle) * r;
      const y = 200 + Math.sin(angle) * r;
      const taille = 4.6 + alea() * 2.4;
      const classe = teintes[Math.floor(alea() * teintes.length)];
      points += `<circle class="${classe}${i === 171 ? ' echange' : ''}" style="--i:${i}" cx="${f(x)}" cy="${f(y)}" r="${f(taille)}"/>`;
      i++;
    }
  }
  return `<div class="scene scene-200" data-scene>
  <svg viewBox="0 0 400 400" aria-hidden="true">${points}${humain(200, 200, 70)}</svg>
  <p class="compteur" aria-hidden="true"><span data-compte="200">200</span><small>liens</small></p>
</div>`;
}

const avatar = (initiales, teinte) => `<span class="avatar ${teinte}" aria-hidden="true">${initiales}</span>`;

function publication({ initiales, teinte, nom, quand, texte = '', image = '' }) {
  return `<article class="pub">
  <header>${avatar(initiales, teinte)}<p><strong>${nom}</strong><span>${quand}</span></p></header>
  ${texte ? `<p class="pub-texte">${texte}</p>` : ''}${image}
  <footer>${icone('jaime')}${icone('commenter')}</footer>
</article>`;
}

const tableauLac = `<svg class="tableau-peint" viewBox="0 0 300 190" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="300" height="190" fill="#E8B05C"/><circle cx="212" cy="74" r="30" fill="#F4EEE3"/><path d="M0 104 C50 70 96 96 140 84 C190 70 240 92 300 76 V190 H0 Z" fill="#8A5A3C"/><path d="M0 128 C80 118 200 124 300 116 V190 H0 Z" fill="#A0452E"/><path d="M96 150 c30 12 70 12 104 0" stroke="#2B2522" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M150 150 V118" stroke="#2B2522" stroke-width="5" stroke-linecap="round"/></svg>`;

const tableauTable = `<svg class="tableau-peint" viewBox="0 0 300 190" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="300" height="190" fill="#E4D6BE"/><path d="M30 120 C100 108 200 108 270 120" stroke="#8A5A3C" stroke-width="12" stroke-linecap="round" fill="none"/><use href="#humain" x="56" y="34" width="56" height="70"/><use href="#humain" x="122" y="26" width="60" height="75" class="tete-jaune"/><use href="#humain" x="190" y="34" width="56" height="70"/><circle cx="150" cy="140" r="16" fill="#C8963E"/></svg>`;

function sceneFil() {
  const pubs = [
    { initiales: 'MT', teinte: 'a-rouge', nom: 'Maëlle Tanguay', quand: 'il y a 6 min', texte: 'Premier café dehors de l’année. Il fait 4 degrés, je m’en fous.' },
    { initiales: 'OB', teinte: 'a-jaune', nom: 'Olivier Brisebois', quand: 'il y a 2 h', image: tableauLac },
    { initiales: 'NC', teinte: 'a-sienne', nom: 'Noémie Charest', quand: 'hier, 19 h 42', texte: 'Souper de fête chez maman. On était onze autour de la table.', image: tableauTable },
    { initiales: 'LG', teinte: 'a-charbon', nom: 'Laurent Gadbois', quand: 'hier, 8 h 15', texte: 'Qui embarque pour le chalet le 14 ?' },
  ]
    .map(publication)
    .join('\n');
  return `<div class="scene scene-fil" data-scene>
  <div class="tel">
    <div class="tel-ecran">
      <div class="fil">
        ${pubs}
        <p class="tout-vu"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="${FLAMME}"/></svg>Tu as tout vu.</p>
      </div>
    </div>
  </div>
  <svg class="ligne-temps" viewBox="0 0 40 400" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M20 6 C14 90 26 160 20 240 C15 300 24 350 20 394"/></svg>
</div>`;
}

function sceneCreer() {
  return `<div class="scene scene-creer" data-scene>
  <div class="tel">
    <div class="tel-ecran">
      <svg class="viseur" viewBox="0 0 300 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="300" height="520" fill="#2B2522"/><circle cx="150" cy="210" r="64" fill="#E07A4A"/><path d="M0 300 C60 250 110 290 160 270 C210 250 250 280 300 262 V520 H0 Z" fill="#8A5A3C"/><path d="M0 360 C90 340 210 352 300 338 V520 H0 Z" fill="#1F1A17"/><use href="#humain" x="60" y="282" width="48" height="60" class="corps-kaolin"/><use href="#humain" x="112" y="276" width="52" height="65" class="corps-kaolin tete-jaune"/><use href="#humain" x="170" y="284" width="46" height="58" class="corps-kaolin"/></svg>
      <p class="chrono" aria-hidden="true"><i></i>60 s max</p>
      <div class="declencheur" aria-hidden="true"><svg viewBox="0 0 100 100"><circle class="piste" cx="50" cy="50" r="44"/><circle class="tour" cx="50" cy="50" r="44" pathLength="1"/></svg><b></b></div>
      <ul class="menu-plus" aria-hidden="true">
        <li>${icone('photo')}Photo</li>
        <li class="choisi">${icone('video')}Vidéo</li>
        <li>${icone('texte')}Texte</li>
      </ul>
      <div class="barre" aria-hidden="true">${icone('accueil')}${icone('decouverte')}<span class="plus">${icone('creer')}</span>${icone('jaime')}${icone('moi')}</div>
    </div>
  </div>
</div>`;
}

function sceneJaime() {
  return `<div class="scene scene-jaime" data-scene>
  <article class="pub pub-grande">
    <header>${avatar('ÉL', 'a-rouge')}<p><strong>Élodie Lachance</strong><span>il y a 20 min</span></p></header>
    <p class="pub-texte">J’ai fini le marathon. 4 h 31. Je ne sens plus mes jambes.</p>
    <footer>
      <span class="coeur"><svg viewBox="0 0 64 64" aria-hidden="true"><path class="coeur-plein" d="M32 53 C32 53 9 41 7 26 C5 14 22 7 32 20 C42 7 59 14 57 26 C55 41 32 53 32 53 Z"/><path class="coeur-trait" pathLength="1" d="M32 53 C32 53 9 41 7 26 C5 14 22 7 32 20 C42 7 59 14 57 26 C55 41 32 53 32 53 Z"/></svg></span>
      ${icone('commenter')}
      <em>Pas de compteur. Juste ta tribu.</em>
    </footer>
  </article>
  <p class="bulle b1">${avatar('RP', 'a-jaune')}<span><strong>Raphaël Pouliot</strong>Tu me niaises ?! Bravo !</span></p>
  <p class="bulle b2">${avatar('MA', 'a-sienne')}<span><strong>Maman</strong>Je suis tellement fière de toi.</span></p>
</div>`;
}

function sceneSante() {
  const gens = [
    ['Camille', 'vive', 0], ['Hugo', 'vive', 1], ['Jeanne', 'faible', 2], ['Tristan', 'vive', 3],
    ['Anouk', 'vive', 4], ['Bastien', 'eteinte', 5], ['Rosalie', 'vive', 6], ['Mathis', 'faible', 7],
  ]
    .map(([nom, etat, i]) => `<li class="braise ${etat}" style="--i:${i}"><svg viewBox="0 0 64 64" aria-hidden="true"><path class="lueur" d="${FLAMME}"/><path class="coeur-braise" d="M32 30 C38 38 40 44 37 49 C35 53 29 53 27 49 C24 44 26 38 32 30 Z"/></svg><span>${nom}</span></li>`)
    .join('');
  return `<div class="scene scene-sante" data-scene>
  <ul class="braises">${gens}</ul>
  <p class="etiquette" aria-hidden="true"><strong>Bastien</strong>Ça fait longtemps. Tu lui écris, ou tu libères sa place ?</p>
</div>`;
}

function feuDeCamp() {
  const alea = hasard(14);
  const places = [];
  const n = 10;
  for (let i = 0; i < n; i++) {
    // Un demi-cercle autour du feu : les plus loin au centre, plus petits et plus haut.
    const tour = i / (n - 1);
    const loin = Math.sin(tour * Math.PI);
    const x = 400 + (tour - 0.5) * 650;
    const y = 318 - loin * 92 + (alea() - 0.5) * 8;
    const taille = 150 - loin * 52 + alea() * 10;
    places.push({ x, y, taille, i, teinte: ['', 'tete-jaune', 'tete-braise'][Math.floor(alea() * 3)] });
  }
  const tribu = places
    .sort((a, b) => a.y - b.y)
    .map((p) => `<g class="assis" style="--i:${p.i}">${humain(p.x, p.y, p.taille, `corps-kaolin ${p.teinte}`)}</g>`)
    .join('');
  const etincelles = Array.from({ length: 9 }, (_, i) => `<circle class="etincelle" style="--i:${i};--x:${Math.round((alea() - 0.5) * 140)}px" cx="${400 + Math.round((alea() - 0.5) * 50)}" cy="270" r="${f(2.5 + alea() * 2.5)}"/>`).join('');
  return `<svg class="feu-de-camp" viewBox="0 0 800 440" aria-hidden="true">
  <ellipse class="lueur-sol" cx="400" cy="372" rx="390" ry="62"/>
  ${tribu}
  <g class="feu" transform="translate(400 380) scale(1.5) translate(-400 -352)"><path class="flamme f1" d="M400 216 C440 262 458 300 440 336 C426 362 374 362 360 336 C342 300 366 268 400 216 Z"/><path class="flamme f2" d="M400 262 C422 290 430 312 420 334 C412 350 388 350 380 334 C370 312 380 292 400 262 Z"/><path class="buches" d="M348 352 L452 338 M352 338 L450 354"/></g>
  ${etincelles}
</svg>`;
}

/** Le logo : le T humain suivi de « ribu », peint au même pinceau que le kit de marque. */
function motTribu({ anime = false } = {}) {
  const id = (nom) => (anime ? ` id="${nom}"` : '');
  return `<svg class="mot-tribu" viewBox="-10 -4 500 208" role="img" aria-label="Tribu"><title>Tribu</title>
      <g${id('perso')}><circle class="tete" cx="100" cy="40" r="17"/><path${id('bras')} class="pinceau gros" d="M42 82 C78 72 122 72 158 80"/><path class="pinceau gros" d="M100 84 C97 112 103 140 100 170"/></g>
      <path class="pinceau lettre" pathLength="1" d="M168 106 C167 128 169 150 168 170 M169 132 C173 114 187 104 208 107"/>
      <path class="pinceau lettre" pathLength="1" d="M240 106 C239 128 241 150 240 170"/>
      <circle class="point-i" cx="240" cy="72" r="12"/>
      <path class="pinceau lettre" pathLength="1" d="M278 42 C277 90 279 130 278 170 M279 128 C287 111 302 104 317 104 C338 104 349 120 349 137 C349 156 337 170 316 170 C300 170 287 166 279 158"/>
      <path class="pinceau lettre" pathLength="1" d="M388 106 C386 126 385 148 394 160 C406 175 432 171 442 150 M444 106 C443 128 445 150 444 170"/>
    </svg>`;
}

const MANIFESTE = [
  'Les réseaux sont devenus trop grands pour nous.',
  'Des milliers d’abonnés, des fils sans fin, du contenu fabriqué.',
  '*Tribu revient à l’échelle humaine :*',
  '*deux cents personnes, les tiennes.*',
];

function manifeste() {
  return MANIFESTE.map((phrase) => {
    const fort = phrase.startsWith('*');
    const mots = phrase.replace(/\*/g, '').split(' ');
    return mots.map((mot) => `<span class="mot${fort ? ' fort' : ''}">${mot}</span>`).join(' ');
  }).join(' ');
}

const SANS = ['Pas d’algorithme', 'Pas de pub', 'Pas de stories', 'Pas de messages privés', 'Pas de contenu IA', 'Pas de compteurs', 'Pas de recommandations'];

function bande() {
  const serie = SANS.map((s) => `<span>${s}</span>`).join('');
  return `<div class="bande" aria-label="${SANS.join(', ')}"><div class="bande-piste" aria-hidden="true">${serie}${serie}</div></div>`;
}

function trait({ numero, titre, texte, scene, sens }) {
  return `<section class="trait-app ${sens}">
  <div class="trait-texte" data-apparait>
    <p class="numero">${numero}</p>
    <h2>${titre}</h2>
    <p>${texte}</p>
  </div>
  ${scene}
</section>`;
}

/** Les balises à mettre dans <head> pour la page d'accueil. */
export const teteAccueil = `<link rel="stylesheet" href="/accueil.css">
<script>document.documentElement.classList.add('js');if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('intro');</script>
<script src="/accueil.js" defer></script>`;

/** Le corps de la page d'accueil. `boutons` est le bloc de téléchargement de build.mjs. */
export function corpsAccueil({ boutons }) {
  const etoiles = (() => {
    const alea = hasard(77);
    return Array.from({ length: 46 }, () => `<circle cx="${Math.round(alea() * 1600)}" cy="${Math.round(alea() * 560)}" r="${f(1 + alea() * 2.2)}" opacity="${f(0.35 + alea() * 0.6)}"/>`).join('');
  })();

  return `<svg class="reserve" width="0" height="0" aria-hidden="true"><symbol id="humain" viewBox="20 0 160 200"><circle class="h-tete" cx="100" cy="40" r="17"/><path class="h-corps" d="M42 82 C78 72 122 72 158 80 M100 84 C97 112 103 140 100 170"/></symbol></svg>
<main>
<section class="grotte" id="grotte">
  <svg class="dehors" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <g class="etoiles" data-par="0.1">${etoiles}</g>
    <g class="astre" data-par="0.42"><circle class="halo" cx="1150" cy="350" r="190"/><circle class="disque" cx="1150" cy="350" r="104"/></g>
    <path class="colline c1" data-par="0.26" d="M-40 690 C180 630 380 660 560 690 C760 722 900 600 1100 612 C1300 624 1450 684 1640 646 V1400 H-40 Z"/>
    <path class="colline c2" data-par="0.14" d="M-40 800 C240 742 420 792 640 800 C900 810 1100 722 1300 742 C1440 756 1540 792 1640 778 V1400 H-40 Z"/>
    <path class="colline c3" d="M-40 912 C300 872 600 900 900 890 C1200 880 1400 910 1640 890 V1400 H-40 Z"/>
  </svg>
  <div class="grotte-contenu">
    <h1 class="logo">${motTribu({ anime: true })}</h1>
    <p class="accroche apres">Le réseau social de tes vraies personnes.</p>
    <p class="sous-titre apres">200 proches au maximum. Pas d’algorithme, pas de pub.</p>
    <div class="apres">${boutons}</div>
    <p class="petit apres">Pour iPhone. Réservé aux 16 ans et plus.</p>
  </div>
  <svg class="roche" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><radialGradient id="lueur-feu" cx="0.2" cy="0.95" r="0.75"><stop offset="0" stop-color="#E07A4A" stop-opacity="0.5"/><stop offset="0.5" stop-color="#A0452E" stop-opacity="0.16"/><stop offset="1" stop-color="#A0452E" stop-opacity="0"/></radialGradient></defs>
    <g id="roche-1"><path class="paroi p1" fill-rule="evenodd" d="${paroi(150, 3)}"/><path class="arete" d="${bouche(150, 3)}"/></g>
    <g id="roche-2"><path class="paroi p2" fill-rule="evenodd" d="${paroi(245, 8)}"/><path class="arete" d="${bouche(245, 8)}"/>${peinturesMilieu()}</g>
    <g id="roche-3"><path class="paroi p3" fill-rule="evenodd" d="${paroi(350, 21)}"/>${peinturesDevant()}<rect class="lueur-feu" x="-400" y="-400" width="2400" height="1800" fill="url(#lueur-feu)"/></g>
  </svg>
  <div class="noir" aria-hidden="true"></div>
  <button class="passer" type="button">Passer l’entrée</button>
  <a class="descendre apres" href="#manifeste"><span>Sors de la grotte</span><svg viewBox="0 0 24 40" aria-hidden="true"><path d="M12 3 C11 14 13 24 12 36 M4 27 L12 37 L20 27"/></svg></a>
</section>

<section class="manifeste" id="manifeste">
  <p class="surtitre">Pourquoi Tribu</p>
  <p class="manifeste-texte" data-manifeste>${manifeste()}</p>
</section>

${trait({
  numero: '01',
  titre: '200 liens, pas un de plus.',
  texte: 'Un lien, c’est une amitié réciproque. Quand ta tribu est pleine, tu fais de la place avant d’ajouter quelqu’un. Tu choisis qui compte.',
  scene: sceneDeuxCents(),
  sens: 'gauche',
})}
${trait({
  numero: '02',
  titre: 'Un fil qui a une fin.',
  texte: 'Seulement les publications de ta tribu, de la plus récente à la plus ancienne. Aucune recommandation, aucun algorithme. Quand tu as tout vu, on te le dit.',
  scene: sceneFil(),
  sens: 'droite',
})}
${trait({
  numero: '03',
  titre: 'Photo, vidéo, texte. Du vrai.',
  texte: 'Un seul bouton pour publier. Des vidéos de 60 secondes, filmées comme elles viennent. Le contenu généré par IA est interdit.',
  scene: sceneCreer(),
  sens: 'gauche',
})}
${trait({
  numero: '04',
  titre: 'Un J’aime, un commentaire.',
  texte: 'Pas de compteurs, pas de course aux chiffres. Les comptes sont tous privés : ce que tu publies reste entre toi et ta tribu.',
  scene: sceneJaime(),
  sens: 'droite',
})}
${trait({
  numero: '05',
  titre: 'La santé de ta tribu.',
  texte: 'Tribu te montre les liens qui s’éteignent, ceux avec qui tu n’échanges plus. À toi de raviver la braise ou de laisser la place à quelqu’un d’autre.',
  scene: sceneSante(),
  sens: 'gauche',
})}

${bande()}

<section class="veillee">
  ${feuDeCamp()}
  <div class="veillee-texte" data-apparait>
    <div class="veillee-logo">${motTribu()}</div>
    <h2>Ta tribu t’attend.</h2>
    <p>Télécharge Tribu et invite tes proches avec ton lien ou ton code QR.</p>
    ${boutons}
    <p class="petit">Pour iPhone. Réservé aux 16 ans et plus.</p>
  </div>
</section>
</main>`;
}
