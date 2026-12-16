// Page d'accueil de Tribu.
// 1. La grotte : un décor peint en couches. Le cellulaire est déjà dans l'entrée ; en défilant,
//    la grotte s'ouvre autour de lui, l'avant-plan s'écarte et il vient vers nous.
// 2. Plus bas : manifeste mot à mot, scènes qui se lancent en entrant à l'écran.
// Sans JavaScript ou en « mouvement réduit », le hero reste fixe, sans épinglage.

(() => {
  const racine = document.documentElement;
  const grotte = document.getElementById('grotte');
  if (!grotte) return;

  const borne = (x) => Math.min(1, Math.max(0, x));
  const etape = (t, debut, duree) => borne((t - debut) / duree);
  const entreSort = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const sort = (x) => 1 - Math.pow(1 - x, 3);
  const melange = (a, b, x) => a + (b - a) * x;

  // ---------- La grotte : le décor en couches s'ouvre avec le défilement ----------

  const scene = grotte.querySelector('.grotte-scene');
  const decor = grotte.querySelector('.decor');
  const ciel = grotte.querySelector('.c-ciel');
  const volLoin = grotte.querySelector('.c-vol-loin');
  const antre = grotte.querySelector('.c-antre');
  const mont = grotte.querySelector('.c-mont');
  const avant = grotte.querySelector('.c-avant');
  const rocheG = grotte.querySelector('.roche-g');
  const rocheD = grotte.querySelector('.roche-d');
  const ancre = grotte.querySelector('.ancre-tel');
  const tel = grotte.querySelector('.tel-hero');
  const acte1 = grotte.querySelector('.acte-1');
  const acte2 = grotte.querySelector('.acte-2');
  const fondu = grotte.querySelector('.fondu');
  const descendre = grotte.querySelector('.descendre');
  const portrait = matchMedia('(max-aspect-ratio: 4/5)');
  const anime = racine.classList.contains('defile');
  // Part de la hauteur du décor que le cellulaire occupe quand il est dans l'entrée.
  const DANS_LA_GROTTE = 0.44;
  let sx = 0; // la souris, de -1 à 1 : les couches glissent un peu selon leur profondeur
  let sy = 0;

  /** Dessine le hero à l'avancement p (0 = le cellulaire dans l'entrée, 1 = devant nous). */
  function rendre(p) {
    const L = scene.clientWidth;
    const H = scene.clientHeight;
    const h = decor.offsetHeight;
    const glisse = (prof) => `translate3d(${(-sx * prof).toFixed(1)}px, ${(-sy * prof * 0.6).toFixed(1)}px, 0)`;

    // La caméra avance : la montagne grossit autour de l'entrée, qui s'ouvre sur le cellulaire.
    const ouvre = sort(etape(p, 0, 0.85));
    const zm = 1 + ouvre * (portrait.matches ? 0.5 : 0.72);
    ciel.style.transform = volLoin.style.transform = `${glisse(5)} scale(${(1 + ouvre * 0.1).toFixed(4)})`;
    antre.style.transform = mont.style.transform = `${glisse(14)} scale(${zm.toFixed(4)})`;

    // Les roches posées devant le cellulaire se tassent sur les côtés : la scène s'ouvre.
    const tasse = entreSort(etape(p, 0, 0.34));
    rocheG.style.transform = `${glisse(22)} translate3d(${(-tasse * 0.34 * decor.offsetWidth).toFixed(1)}px, ${(tasse * 0.05 * h).toFixed(1)}px, 0) rotate(${(-tasse * 7).toFixed(2)}deg) scale(${(1 + tasse * 0.25).toFixed(3)})`;
    rocheD.style.transform = `${glisse(22)} translate3d(${(tasse * 0.34 * decor.offsetWidth).toFixed(1)}px, ${(tasse * 0.05 * h).toFixed(1)}px, 0) rotate(${(tasse * 7).toFixed(2)}deg) scale(${(1 + tasse * 0.25).toFixed(3)})`;

    // L'avant-plan sort par le bas.
    const ecart = entreSort(etape(p, 0, 0.5));
    avant.style.transform = `${glisse(34)} translate3d(0, ${(ecart * 0.42 * h).toFixed(1)}px, 0) scale(${(1 + ecart * 0.5).toFixed(3)})`;

    // Le cellulaire : dans l'entrée au départ, puis il passe devant la roche et vient vers nous.
    const telH = tel.offsetHeight || 600;
    const petit = (DANS_LA_GROTTE * h) / telH;
    const grand = Math.min((H * (portrait.matches ? 0.6 : 0.78)) / telH, (L * (portrait.matches ? 0.74 : 0.4)) / (tel.offsetWidth || 300));
    const sorti = entreSort(etape(p, 0.24, 0.54));
    const x0 = decor.offsetLeft + ancre.offsetLeft;
    const y0 = decor.offsetTop + ancre.offsetTop;
    const x1 = L * (portrait.matches ? 0.5 : 0.71);
    const y1 = H * (portrait.matches ? 0.64 : 0.53);
    const dx = melange(0, x1 - x0, sorti) - sx * melange(14, 24, sorti);
    const dy = melange(0, y1 - y0, sorti) - sy * melange(8, 14, sorti);
    ancre.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${melange(petit, Math.max(petit, grand), sorti).toFixed(4)})`;
    ancre.classList.toggle('devant', p > 0.24);
    if (!anime) return;

    // Le premier texte s'efface.
    const part = etape(p, 0.03, 0.16);
    acte1.style.opacity = 1 - part;
    acte1.style.transform = `translate3d(0, ${(-part * 46).toFixed(1)}px, 0)`;
    acte1.style.visibility = part >= 1 ? 'hidden' : '';
    descendre.style.opacity = 1 - etape(p, 0, 0.05);

    // Le deuxième texte arrive à côté du cellulaire.
    const dit = sort(etape(p, 0.7, 0.16));
    acte2.style.opacity = dit;
    acte2.style.transform = `translate3d(0, ${((1 - dit) * 34).toFixed(1)}px, 0)`;
    acte2.style.visibility = dit > 0 ? 'visible' : 'hidden';

    // La scène se fond dans la page.
    fondu.style.opacity = etape(p, 0.9, 0.1);
  }

  function avancement() {
    if (!anime) return 0;
    const cadre = grotte.getBoundingClientRect();
    const course = cadre.height - window.innerHeight;
    return course > 0 ? borne(-cadre.top / course) : 0;
  }

  // Le défilement et la souris donnent la cible ; on la rejoint en douceur, comme une caméra sur rail.
  let p = 0;
  let cibleX = 0;
  let cibleY = 0;
  let enCours = false;
  function suivre() {
    const cible = avancement();
    p += (cible - p) * 0.16;
    sx += (cibleX - sx) * 0.07;
    sy += (cibleY - sy) * 0.07;
    if (Math.abs(cible - p) < 0.0004) p = cible;
    const pose = p === cible && Math.abs(cibleX - sx) < 0.002 && Math.abs(cibleY - sy) < 0.002;
    rendre(p);
    if (!pose) requestAnimationFrame(suivre);
    else enCours = false;
  }
  function parallaxe() {
    if (enCours) return;
    enCours = true;
    requestAnimationFrame(suivre);
  }
  if (anime && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    scene.addEventListener('pointermove', (e) => {
      cibleX = (e.clientX / scene.clientWidth) * 2 - 1;
      cibleY = (e.clientY / scene.clientHeight) * 2 - 1;
      parallaxe();
    });
  }

  // ---------- Le défilement ----------

  const manifeste = document.querySelector('[data-manifeste]');
  const mots = manifeste ? [...manifeste.querySelectorAll('.mot')] : [];
  const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;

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
    parallaxe();
    if (attendu) return;
    attendu = true;
    requestAnimationFrame(() => {
      attendu = false;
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

  // Pour vérifier le hero à un avancement précis, sans défiler.
  window.tribuGrotte = { rendre };

  p = avancement();
  rendre(p);
})();
