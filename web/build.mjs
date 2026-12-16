// Construit le site de Tribu (matribuapp.com) dans web/dist/.
//
//   node web/build.mjs
//
// Aucune dépendance : le site est fait de pages HTML statiques.
// Les pages légales sont tirées de docs/legal/, qui reste la seule source.

import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const webDir = dirname(fileURLToPath(import.meta.url));
const rootDir = join(webDir, '..');
const dist = join(webDir, 'dist');

export const SITE = {
  domaine: 'matribuapp.com',
  depot: 'https://github.com/SuperMedic430/Tribe',
  // Lien de la fiche App Store, à remplir quand l'app est publiée.
  appStore: '',
  // Lien Google Play, plus tard.
  googlePlay: '',
};

const escape = (text) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Mise en forme dans une ligne : gras, italique, code, liens. */
function inline(text) {
  let out = escape(text);
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/(^|[\s(])\*([^*]+)\*/g, '$1<em>$2</em>');
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, href) => {
    // Les liens entre documents légaux deviennent des liens entre pages du site.
    const map = {
      'POLITIQUE_DE_CONFIDENTIALITE.md': '/confidentialite/',
      'CONDITIONS_UTILISATION.md': '/conditions/',
    };
    const file = href.split('#')[0];
    const target = map[file] ?? (file.endsWith('.md') ? `${SITE.depot}/blob/main/docs/legal/${file}` : href);
    return `<a href="${target}">${label}</a>`;
  });
  return out;
}

/** Convertit le Markdown simple des documents légaux en HTML. */
export function markdownToHtml(markdown) {
  const html = [];
  let paragraph = [];
  let list = null;
  let table = null;
  let quote = [];

  const flushParagraph = () => {
    if (paragraph.length) html.push(`<p>${inline(paragraph.join(' '))}</p>`);
    paragraph = [];
  };
  const flushList = () => {
    if (list) html.push(`<${list.tag}>${list.items.map((i) => `<li>${inline(i)}</li>`).join('')}</${list.tag}>`);
    list = null;
  };
  const flushTable = () => {
    if (table) {
      const [head, ...rows] = table;
      html.push(
        '<div class="tableau"><table><thead><tr>' +
          head.map((c) => `<th>${inline(c)}</th>`).join('') +
          '</tr></thead><tbody>' +
          rows.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('') +
          '</tbody></table></div>',
      );
    }
    table = null;
  };
  const flushQuote = () => {
    if (quote.length) html.push(`<aside class="note">${markdownToHtml(quote.join('\n'))}</aside>`);
    quote = [];
  };
  const flushAll = () => {
    flushParagraph();
    flushList();
    flushTable();
    flushQuote();
  };

  for (const raw of markdown.split('\n')) {
    const line = raw.trimEnd();
    const trimmed = line.trim();
    if (trimmed.startsWith('>')) {
      flushParagraph();
      flushList();
      flushTable();
      quote.push(trimmed.replace(/^>\s?/, ''));
      continue;
    }
    flushQuote();
    if (trimmed === '') {
      flushAll();
    } else if (/^#{1,6} /.test(trimmed)) {
      flushAll();
      const level = trimmed.indexOf(' ');
      html.push(`<h${level}>${inline(trimmed.slice(level + 1))}</h${level}>`);
    } else if (trimmed.startsWith('|')) {
      flushParagraph();
      flushList();
      const cells = trimmed.replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      if (cells.every((c) => /^:?-{3,}:?$/.test(c))) continue;
      table ??= [];
      table.push(cells);
    } else if (/^[-*] /.test(trimmed) || /^\d+\. /.test(trimmed)) {
      flushParagraph();
      flushTable();
      const tag = /^\d/.test(trimmed) ? 'ol' : 'ul';
      if (list && list.tag !== tag) flushList();
      list ??= { tag, items: [] };
      list.items.push(trimmed.replace(/^([-*]|\d+\.) /, ''));
    } else if (list && /^\s+/.test(line)) {
      list.items[list.items.length - 1] += ' ' + trimmed;
    } else {
      flushList();
      flushTable();
      paragraph.push(trimmed);
    }
  }
  flushAll();
  return html.join('\n');
}

function page({ titre, description, chemin, corps, classe = '' }) {
  return `<!DOCTYPE html>
<html lang="fr-CA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(titre)}</title>
<meta name="description" content="${escape(description)}">
<link rel="canonical" href="https://${SITE.domaine}${chemin}">
<meta property="og:title" content="${escape(titre)}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:image" content="https://${SITE.domaine}/icone.png">
<meta name="theme-color" content="#F3EBDD" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#14110F" media="(prefers-color-scheme: dark)">
<link rel="icon" href="/symbole.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/icone.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Caveat+Brush&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/style.css">
</head>
<body class="${classe}">
<header class="entete">
  <a class="marque" href="/"><img src="/symbole.svg" alt="" width="28" height="35"><span>Tribu</span></a>
  <nav><a href="/aide/">Aide</a></nav>
</header>
${corps}
<footer class="pied">
  <p class="pied-marque">Tribu</p>
  <nav>
    <a href="/confidentialite/">Confidentialité</a>
    <a href="/conditions/">Conditions</a>
    <a href="/aide/">Aide</a>
  </nav>
  <p class="petit">Fait au Québec, pour les vraies personnes.</p>
</footer>
</body>
</html>
`;
}

function boutonsTelechargement() {
  const apple = SITE.appStore
    ? `<a class="bouton" href="${SITE.appStore}">Télécharger dans l'App Store</a>`
    : `<span class="bouton bouton-inactif" aria-disabled="true">Bientôt dans l'App Store</span>`;
  const google = SITE.googlePlay
    ? `<a class="bouton bouton-second" href="${SITE.googlePlay}">Disponible sur Google Play</a>`
    : `<span class="bouton bouton-second bouton-inactif" aria-disabled="true">Android : plus tard</span>`;
  return `<div class="boutons">${apple}${google}</div>`;
}

function accueil() {
  const corps = `<main>
<section class="heros">
  <img class="heros-symbole" src="/symbole.svg" alt="" width="120" height="150">
  <h1>Tribu</h1>
  <p class="accroche">Le réseau social de tes vraies personnes.</p>
  <p class="sous-titre">200 proches au maximum. Pas d'algorithme, pas de pub.</p>
  ${boutonsTelechargement()}
  <p class="petit">Pour iPhone. Réservé aux 18 ans et plus.</p>
</section>

<section class="points">
  <article>
    <h2>Un fil qui te ressemble</h2>
    <p>Seulement les publications de ta tribu, de la plus récente à la plus ancienne. Aucune recommandation. Tu sais quand tu as tout vu.</p>
  </article>
  <article>
    <h2>200 liens, pas un de plus</h2>
    <p>Un lien, c'est une amitié réciproque. Quand ta tribu est pleine, tu fais de la place pour ajouter quelqu'un.</p>
  </article>
  <article>
    <h2>Privé par défaut</h2>
    <p>Tous les comptes sont privés et les compteurs sont cachés. On ne vend pas tes données et on ne te suit pas.</p>
  </article>
  <article>
    <h2>Du vrai, pas du fabriqué</h2>
    <p>Photos, textes et vidéos de 60 secondes, faits par de vraies personnes. Le contenu généré par IA est interdit.</p>
  </article>
</section>

<section class="appel">
  <h2>Ta tribu t'attend.</h2>
  ${boutonsTelechargement()}
</section>
</main>`;
  return page({
    titre: 'Tribu : le réseau social de tes vraies personnes',
    description: "Tribu, c'est 200 proches au maximum, un fil chronologique, des comptes privés. Sans algorithme ni publicité.",
    chemin: '/',
    corps,
    classe: 'accueil',
  });
}

function aide() {
  const corps = `<main class="document">
<h1>Aide</h1>
<p>Une question, un problème, un contenu à signaler d'urgence ? Écris-nous, une vraie personne te répond.</p>
<p class="contact"><strong>Courriel :</strong> <a href="mailto:soutien@${SITE.domaine}">soutien@${SITE.domaine}</a></p>

<h2 id="supprimer">Supprimer ton compte</h2>
<p>Dans l'app : <strong>Mon profil › Réglages › Supprimer mon compte</strong>. Ton compte, tes publications, tes photos et vidéos, tes J'aime et tes commentaires sont effacés.</p>
<p>Tu n'as plus l'app ? Écris à <a href="mailto:soutien@${SITE.domaine}?subject=Supprimer%20mon%20compte">soutien@${SITE.domaine}</a> depuis l'adresse de ton compte, avec ton nom d'utilisateur. On supprime le compte et on te le confirme.</p>

<h2>Signaler un contenu</h2>
<p>Dans l'app, touche <strong>Signaler</strong> sous la publication. Pour un contenu illégal ou dangereux (exploitation d'enfants, images intimes partagées sans consentement, menaces), écris-nous aussi directement : on le traite en priorité.</p>

<h2>Tes renseignements personnels</h2>
<p>Pour consulter, corriger ou obtenir une copie de tes renseignements, lis la <a href="/confidentialite/">politique de confidentialité</a> ou écris à <a href="mailto:confidentialite@${SITE.domaine}">confidentialite@${SITE.domaine}</a>.</p>
</main>`;
  return page({
    titre: 'Aide | Tribu',
    description: "Joindre l'équipe de Tribu, supprimer son compte, signaler un contenu.",
    chemin: '/aide/',
    corps,
  });
}

function legal(fichier, chemin, titre, description) {
  const markdown = readFileSync(join(rootDir, 'docs', 'legal', fichier), 'utf8');
  return page({ titre, description, chemin, corps: `<main class="document">\n${markdownToHtml(markdown)}\n</main>` });
}

function redirection(cible) {
  return `<!DOCTYPE html><html lang="fr-CA"><head><meta charset="utf-8"><title>Tribu</title><link rel="canonical" href="${cible}"><meta http-equiv="refresh" content="0; url=${cible}"></head><body><a href="${cible}">Continuer</a></body></html>\n`;
}

function ecrire(chemin, contenu) {
  const fichier = join(dist, chemin);
  mkdirSync(dirname(fichier), { recursive: true });
  writeFileSync(fichier, contenu);
}

export function build() {
  rmSync(dist, { recursive: true, force: true });
  mkdirSync(dist, { recursive: true });
  cpSync(join(webDir, 'static'), dist, { recursive: true });
  ecrire('index.html', accueil());
  ecrire('aide/index.html', aide());
  ecrire('soutien/index.html', redirection('/aide/'));
  ecrire('supprimer-compte/index.html', redirection('/aide/#supprimer'));
  ecrire(
    'confidentialite/index.html',
    legal('POLITIQUE_DE_CONFIDENTIALITE.md', '/confidentialite/', 'Politique de confidentialité | Tribu', 'Ce que Tribu collecte, pourquoi, et tes droits.'),
  );
  ecrire(
    'conditions/index.html',
    legal('CONDITIONS_UTILISATION.md', '/conditions/', "Conditions d'utilisation | Tribu", "Les règles d'utilisation de Tribu."),
  );
  ecrire('404.html', page({ titre: 'Page introuvable | Tribu', description: 'Page introuvable.', chemin: '/404.html', corps: '<main class="document"><h1>Page introuvable</h1><p><a href="/">Retour à l\'accueil</a></p></main>' }));
  ecrire('CNAME', `${SITE.domaine}\n`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  build();
  console.log(`Site construit dans ${dist}`);
}
