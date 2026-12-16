// Page d'accueil de Tribu.
// 1. L'entrée : on traverse les couches de la grotte, le personnage sort au jour,
//    ouvre les bras (il devient le T) et le mot « Tribu » se peint.
// 2. Au défilement : parallaxe du paysage, manifeste mot à mot, scènes qui se lancent.
// Sans JavaScript ou en « mouvement réduit », la page s'affiche directement dans son état final.

(() => {
  const racine = document.documentElement;
  const grotte = document.getElementById('grotte');
  if (!grotte) return;

  const borne = (x) => Math.min(1, Math.max(0, x));
  const etape = (t, debut, duree) => borne((t - debut) / duree);
  const entreSort = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const sort = (x) => 1 - Math.pow(1 - x, 3);
  const rebond = (x) => 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2);
  const melange = (a, b, x) => a + (b - a) * x;

  // ---------- L'entrée ----------

  const DUREE = 6400;
  const logo = grotte.querySelector('.logo svg');
  const perso = document.getElementById('perso');
  const bras = document.getElementById('bras');
  const lettres = [...grotte.querySelectorAll('.lettre')];
  const pointI = grotte.querySelector('.point-i');
  const noir = grotte.querySelector('.noir');
  const astre = grotte.querySelector('.astre');
  const couches = [
    // [élément, début, durée, agrandissement final] : la plus proche part en premier.
    [document.getElementById('roche-3'), 1700, 2300, 7],
    [document.getElementById('roche-2'), 1900, 2400, 11],
    [document.getElementById('roche-1'), 2100, 2500, 17],
  ];
  // Bras le long du corps, puis bras ouverts (le T du logo).
  const BRAS_BAS = [83, 140, 85, 90, 115, 90, 117, 140];
  const BRAS_T = [42, 82, 78, 72, 122, 72, 158, 80];
  // Quand chaque trait de « ribu » se peint : [début, durée].
  const TRAITS = [[4750, 420], [5080, 260], [5300, 520], [5740, 480]];
  let leverAstre = 0;

  function poseBras(ouverture, balancement) {
    const p = BRAS_BAS.map((v, i) => melange(v, BRAS_T[i], ouverture));
    p[0] += balancement;
    p[6] += balancement;
    bras.setAttribute('d', `M${p[0]} ${p[1]} C${p[2]} ${p[3]} ${p[4]} ${p[5]} ${p[6]} ${p[7]}`);
  }

  /** Dessine l'entrée à l'instant t (en millisecondes). */
  function image(t) {
    noir.style.opacity = 1 - etape(t, 150, 900);

    for (const [groupe, debut, duree, grandeur] of couches) {
      const p = entreSort(etape(t, debut, duree));
      const s = Math.exp(p * Math.log(grandeur));
      groupe.setAttribute('transform', `translate(800 560) scale(${s.toFixed(4)}) translate(-800 -560)`);
      groupe.style.opacity = 1 - etape(t, debut + duree * 0.82, duree * 0.18);
    }

    // Le personnage : de la bouche de la grotte jusqu'à sa place dans le logo.
    const cadre = logo.getBoundingClientRect();
    const scene = grotte.getBoundingClientRect();
    const k = cadre.width / 500; // pixels par unité du logo
    const finX = cadre.left + 110 * k;
    const finY = cadre.top + 109 * k;
    const bouche = Math.max(scene.width / 1600, scene.height / 1000); // échelle du dessin de la roche
    const departX = scene.left + scene.width / 2;
    const departY = scene.top + scene.height / 2 + 100 * bouche;
    const petit = (110 * bouche) / (170 * k); // il tient debout dans la bouche du fond

    const approche = sort(etape(t, 500, 1300));
    const sortie = entreSort(etape(t, 2300, 2100));
    const taille = melange(melange(petit * 0.5, petit, approche), 1, sortie);
    const marche = 1 - etape(t, 4200, 300);
    const pas = Math.sin(t / 105) * marche;
    const x = melange(departX, finX, sortie);
    const y = melange(departY - (1 - approche) * 26 * bouche, finY, sortie) - Math.abs(pas) * 5 * k * taille;
    const penche = pas * 3.2;
    perso.style.opacity = etape(t, 450, 500);
    perso.setAttribute(
      'transform',
      `translate(${((x - finX) / k).toFixed(2)} ${((y - finY) / k).toFixed(2)}) translate(100 105) rotate(${penche.toFixed(2)}) scale(${taille.toFixed(4)}) translate(-100 -105)`,
    );
    poseBras(t >= 4250 ? rebond(etape(t, 4250, 800)) : 0, pas * 3);

    TRAITS.forEach(([debut, duree], i) => {
      const p = sort(etape(t, debut, duree));
      lettres[i].style.opacity = t >= debut ? 1 : 0;
      lettres[i].style.strokeDashoffset = 1 - p;
    });
    const point = etape(t, 5330, 320);
    pointI.style.opacity = point > 0 ? 1 : 0;
    pointI.style.transform = `scale(${point > 0 ? rebond(point) : 0})`;

    leverAstre = (1 - sort(etape(t, 3300, 2600))) * 180;
    parallaxe();
  }

  function finir() {
    if (!racine.classList.contains('intro')) return;
    racine.classList.remove('intro');
    racine.classList.add('pret');
    leverAstre = 0;
    perso.removeAttribute('transform');
    perso.style.opacity = '';
    poseBras(1, 0);
    for (const el of [...lettres, pointI]) el.removeAttribute('style');
    parallaxe();
    for (const type of ['wheel', 'touchmove', 'keydown']) window.removeEventListener(type, finir);
  }

  function jouer() {
    window.scrollTo(0, 0);
    const depart = performance.now();
    const tic = (maintenant) => {
      if (!racine.classList.contains('intro')) return;
      const t = maintenant - depart;
      image(t);
      if (t >= DUREE) finir();
      else requestAnimationFrame(tic);
    };
    image(0);
    requestAnimationFrame(tic);
    for (const type of ['wheel', 'touchmove', 'keydown']) window.addEventListener(type, finir, { passive: true });
    grotte.querySelector('.passer').addEventListener('click', finir);
  }

  // ---------- Le défilement ----------

  const plans = [...grotte.querySelectorAll('[data-par]')].map((el) => [el, Number(el.dataset.par)]);
  const contenu = grotte.querySelector('.grotte-contenu');
  const manifeste = document.querySelector('[data-manifeste]');
  const mots = manifeste ? [...manifeste.querySelectorAll('.mot')] : [];
  const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function parallaxe() {
    const y = reduit ? 0 : Math.min(window.scrollY, grotte.offsetHeight);
    for (const [el, force] of plans) {
      const lever = el === astre ? leverAstre : 0;
      el.style.transform = `translate3d(0, ${(y * force + lever).toFixed(1)}px, 0)`;
    }
    if (!racine.classList.contains('intro')) contenu.style.transform = y ? `translate3d(0, ${(y * -0.12).toFixed(1)}px, 0)` : '';
  }

  function dire() {
    if (!mots.length) return;
    const cadre = manifeste.getBoundingClientRect();
    const h = window.innerHeight;
    // Le texte se dit entre son entrée par le bas et son arrivée au tiers haut de l'écran.
    const avance = borne((h * 0.86 - cadre.top) / (cadre.height + h * 0.3));
    const jusque = reduit ? mots.length : Math.round(avance * mots.length);
    mots.forEach((mot, i) => mot.classList.toggle('dit', i < jusque));
  }

  let attendu = false;
  function auDefilement() {
    if (attendu) return;
    attendu = true;
    requestAnimationFrame(() => {
      attendu = false;
      parallaxe();
      dire();
    });
  }

  // Les scènes démarrent quand elles entrent à l'écran.
  function compter(el) {
    const cible = Number(el.dataset.compte);
    if (reduit) return;
    const depart = performance.now();
    const duree = cible * 13 + 500;
    const tic = (maintenant) => {
      const p = borne((maintenant - depart) / duree);
      el.textContent = Math.round(cible * p);
      if (p < 1) requestAnimationFrame(tic);
    };
    requestAnimationFrame(tic);
  }

  const aVoir = document.querySelectorAll('[data-scene], [data-apparait], .veillee');
  if ('IntersectionObserver' in window) {
    const guetteur = new IntersectionObserver(
      (entrees) => {
        for (const entree of entrees) {
          if (!entree.isIntersecting) continue;
          entree.target.classList.add('vu');
          entree.target.querySelectorAll('[data-compte]').forEach(compter);
          guetteur.unobserve(entree.target);
        }
      },
      { threshold: 0.3 },
    );
    aVoir.forEach((el) => guetteur.observe(el));
  } else {
    aVoir.forEach((el) => el.classList.add('vu'));
  }

  window.addEventListener('scroll', auDefilement, { passive: true });
  window.addEventListener('resize', auDefilement);
  dire();

  // Pour filmer ou vérifier l'entrée image par image.
  window.tribuEntree = { image, finir, DUREE };

  if (racine.classList.contains('intro')) jouer();
  else parallaxe();
})();
