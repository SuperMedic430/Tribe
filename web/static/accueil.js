// Page d'accueil de Tribu.
// 1. La grotte : une photo en couches. En défilant, la caméra entre vers la bouche de la
//    grotte, les rochers d'avant-plan s'écartent et le cellulaire sort du noir vers nous.
// 2. Plus bas : manifeste mot à mot, scènes qui se lancent en entrant à l'écran.
// Sans JavaScript ou en « mouvement réduit », le hero reste une image fixe, sans épinglage.

(() => {
  const racine = document.documentElement;
  const grotte = document.getElementById('grotte');
  if (!grotte) return;

  const borne = (x) => Math.min(1, Math.max(0, x));
  const etape = (t, debut, duree) => borne((t - debut) / duree);
  const entreSort = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const sort = (x) => 1 - Math.pow(1 - x, 3);
  const melange = (a, b, x) => a + (b - a) * x;

  // ---------- La grotte : la caméra avance avec le défilement ----------

  const scene = grotte.querySelector('.grotte-scene');
  const fond = grotte.querySelector('.plan-fond');
  const braise = grotte.querySelector('.braise-fond');
  const acte1 = grotte.querySelector('.acte-1');
  const acte2 = grotte.querySelector('.acte-2');
  const sortie = grotte.querySelector('.sortie');
  const tel = grotte.querySelector('.tel-hero');
  const rocheG = grotte.querySelector('.roche-gauche');
  const rocheD = grotte.querySelector('.roche-droite');
  const fondu = grotte.querySelector('.fondu');
  const descendre = grotte.querySelector('.descendre');
  const portrait = matchMedia('(max-aspect-ratio: 4/5)');
  const anime = racine.classList.contains('defile');
  // Où est la bouche de la grotte dans chaque photo (mêmes valeurs que --mx / --my dans le CSS).
  const PHOTO = {
    paysage: { ratio: 16 / 9, mx: 0.5, my: 0.57, hauteurBouche: 0.36 },
    portrait: { ratio: 9 / 16, mx: 0.505, my: 0.59, hauteurBouche: 0.18 },
  };

  /** Dessine le hero à l'avancement p (0 = devant la falaise, 1 = le cellulaire est sorti). */
  function rendre(p) {
    const L = scene.clientWidth;
    const H = scene.clientHeight;
    const photo = portrait.matches ? PHOTO.portrait : PHOTO.paysage;

    // La caméra entre vers la bouche de la grotte.
    const zoom = 1 + entreSort(etape(p, 0, 0.82)) * 1.2;
    fond.style.transform = braise.style.transform = `scale(${zoom.toFixed(4)})`;

    // Les rochers d'avant-plan s'écartent : le hero s'ouvre.
    const ecart = entreSort(etape(p, 0, 0.46));
    rocheG.style.transform = `translate3d(${(-ecart * 0.5 * L).toFixed(1)}px, ${(ecart * 0.2 * H).toFixed(1)}px, 0) scale(${(1 + ecart * 0.8).toFixed(3)})`;
    rocheD.style.transform = `translate3d(${(ecart * 0.5 * L).toFixed(1)}px, ${(ecart * 0.2 * H).toFixed(1)}px, 0) scale(${(1 + ecart * 0.8).toFixed(3)})`;

    // Le premier texte s'efface.
    const part = etape(p, 0.03, 0.17);
    acte1.style.opacity = 1 - part;
    acte1.style.transform = `translate3d(0, ${(-part * 46).toFixed(1)}px, 0)`;
    acte1.style.visibility = part >= 1 ? 'hidden' : '';
    descendre.style.opacity = 1 - etape(p, 0, 0.05);

    // Le cellulaire sort du noir de la grotte et vient vers nous.
    const hauteurPhoto = L / H > photo.ratio ? L / photo.ratio : H;
    const bouche = photo.hauteurBouche * hauteurPhoto;
    const petit = (bouche * 0.42) / (tel.offsetHeight || 1);
    const sorti = entreSort(etape(p, 0.17, 0.6));
    const taille = melange(petit, 1, sorti);
    const x = melange(photo.mx * L, sortie.offsetLeft, sorti);
    const y = melange((photo.my + 0.03) * H, sortie.offsetTop, sorti);
    sortie.style.opacity = etape(p, 0.13, 0.07);
    sortie.style.transform = `translate3d(${(x - sortie.offsetLeft).toFixed(1)}px, ${(y - sortie.offsetTop).toFixed(1)}px, 0) rotate(${((1 - sorti) * -7).toFixed(2)}deg) scale(${taille.toFixed(4)})`;
    tel.style.setProperty('--nuit', (0.9 * (1 - sort(etape(p, 0.17, 0.42)))).toFixed(3));

    // Le deuxième texte arrive à côté du cellulaire.
    const dit = sort(etape(p, 0.72, 0.16));
    acte2.style.opacity = dit;
    acte2.style.transform = `translate3d(0, ${((1 - dit) * 34).toFixed(1)}px, 0)`;
    acte2.style.visibility = dit > 0 ? 'visible' : 'hidden';

    // La scène se fond dans la page.
    fondu.style.opacity = etape(p, 0.9, 0.1);
  }

  function avancement() {
    const cadre = grotte.getBoundingClientRect();
    const course = cadre.height - window.innerHeight;
    return course > 0 ? borne(-cadre.top / course) : 0;
  }

  // Le défilement donne la cible ; on la rejoint en douceur, comme une caméra sur rail.
  let p = 0;
  let enCours = false;
  function suivre() {
    const cible = avancement();
    p += (cible - p) * 0.16;
    if (Math.abs(cible - p) < 0.0004) p = cible;
    rendre(p);
    if (p !== cible) requestAnimationFrame(suivre);
    else enCours = false;
  }
  function parallaxe() {
    if (!anime || enCours) return;
    enCours = true;
    requestAnimationFrame(suivre);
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

  if (anime) {
    p = avancement();
    rendre(p);
  }
})();
