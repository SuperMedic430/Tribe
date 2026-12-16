// Met les textes légaux dans l'app à partir de docs/legal/.
//
//   npm run legal         régénère src/legal/generated.ts
//   npm run legal:check   échoue si le fichier généré ne suit plus docs/legal/ (utilisé par la CI)
//
// docs/legal/ est la seule source : on ne modifie jamais le fichier généré à la main.
// Les textes sont dans l'app pour être lisibles sans réseau, avant même d'avoir un compte.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const appDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const legalDir = join(appDir, '..', 'docs', 'legal');
const target = join(appDir, 'src', 'legal', 'generated.ts');
const check = process.argv.includes('--check');

const DOCUMENTS = {
  confidentialite: 'POLITIQUE_DE_CONFIDENTIALITE.md',
  conditions: 'CONDITIONS_UTILISATION.md',
};

/** Retire la mise en forme Markdown d'une ligne : il reste du texte simple. */
function plain(text) {
  return text
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/(^|[\s(])\*([^*]+)\*/g, '$1$2')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function cells(line) {
  return line
    .trim()
    .replace(/^\||\|$/g, '')
    .split('|')
    .map((cell) => plain(cell));
}

/** Découpe un document en blocs simples : titre, paragraphe, puce, note, ligne de tableau. */
export function parse(markdown) {
  const blocks = [];
  let paragraph = [];
  let headers = null;
  const flush = () => {
    if (paragraph.length > 0) blocks.push({ type: 'p', text: plain(paragraph.join(' ')) });
    paragraph = [];
  };
  for (const raw of markdown.split('\n')) {
    const line = raw.trimEnd();
    if (!line.trim().startsWith('|')) headers = null;
    if (line.trim() === '') {
      flush();
    } else if (/^#{1,6} /.test(line)) {
      flush();
      const level = line.indexOf(' ');
      blocks.push({ type: level === 1 ? 'title' : 'heading', text: plain(line.slice(level + 1)) });
    } else if (/^\s*[-*] /.test(line)) {
      flush();
      blocks.push({ type: 'bullet', text: plain(line.replace(/^\s*[-*] /, '')) });
    } else if (/^\s*\d+\. /.test(line)) {
      flush();
      blocks.push({ type: 'bullet', text: plain(line.trim()) });
    } else if (line.startsWith('>')) {
      flush();
      blocks.push({ type: 'note', text: plain(line.replace(/^>\s?/, '')) });
    } else if (line.trim().startsWith('|')) {
      flush();
      const row = cells(line);
      if (row.every((cell) => /^:?-+:?$/.test(cell))) continue;
      if (headers === null) {
        headers = row;
        continue;
      }
      // Une ligne de tableau devient une fiche : la première case en titre, les autres étiquetées.
      blocks.push({
        type: 'row',
        text: row[0],
        details: row.slice(1).map((cell, index) => `${headers[index + 1]} : ${cell}`),
      });
    } else if (/^-{3,}$/.test(line.trim())) {
      flush();
    } else {
      paragraph.push(line.trim());
    }
  }
  flush();
  return blocks.filter((block) => block.text !== '');
}

const documents = Object.fromEntries(
  Object.entries(DOCUMENTS).map(([key, file]) => [key, parse(readFileSync(join(legalDir, file), 'utf8'))]),
);

const content = `// FICHIER GÉNÉRÉ par scripts/sync-legal.mjs à partir de docs/legal/. Ne pas modifier à la main.
// Pour changer un texte : modifier docs/legal/, puis lancer « npm run legal ».

export type LegalBlock =
  | { type: 'title' | 'heading' | 'p' | 'bullet' | 'note'; text: string }
  | { type: 'row'; text: string; details: string[] };

export type LegalDocumentId = ${Object.keys(DOCUMENTS)
  .map((key) => `'${key}'`)
  .join(' | ')};

export const legalDocuments: Record<LegalDocumentId, LegalBlock[]> = ${JSON.stringify(documents, null, 2)};
`;

const current = existsSync(target) ? readFileSync(target, 'utf8') : null;
if (current !== content) {
  if (check) {
    console.error(
      'src/legal/generated.ts ne suit plus docs/legal/. Lance « npm run legal » et commite le résultat.',
    );
    process.exit(1);
  }
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, content);
  console.log('écrit src/legal/generated.ts');
} else if (check) {
  console.log('Les textes légaux sont à jour.');
}
