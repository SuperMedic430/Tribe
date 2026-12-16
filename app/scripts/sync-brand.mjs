// Génère le code et les images de marque de l'app à partir de design/brand/.
//
//   npm run brand         régénère src/brand/generated/ et assets/brand/
//   npm run brand:check   échoue si les fichiers générés ne suivent plus design/brand/ (utilisé par la CI)
//
// design/brand/ est la seule source : on ne modifie jamais les fichiers générés à la main.

import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const appDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const brandDir = join(appDir, '..', 'design', 'brand');
const check = process.argv.includes('--check');
const stale = [];

function emit(relativePath, content) {
  const target = join(appDir, relativePath);
  const next = Buffer.isBuffer(content) ? content : Buffer.from(content, 'utf8');
  const current = existsSync(target) ? readFileSync(target) : null;
  const same = current !== null && hash(current) === hash(next);
  if (same) return;
  if (check) {
    stale.push(relativePath);
    return;
  }
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, next);
  console.log(`écrit ${relativePath}`);
}

function hash(buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}

const HEADER = `// FICHIER GÉNÉRÉ par scripts/sync-brand.mjs à partir de design/brand/. Ne pas modifier à la main.\n// Pour changer une valeur : modifier design/brand/, puis lancer « npm run brand ».\n\n`;

// --- Tokens -----------------------------------------------------------------

const tokens = JSON.parse(readFileSync(join(brandDir, 'tokens', 'tokens.json'), 'utf8'));
emit(
  'src/brand/generated/tokens.ts',
  `${HEADER}export const tokens = ${JSON.stringify(tokens, null, 2)} as const;\n`,
);

// --- Icônes -----------------------------------------------------------------
// Chaque SVG de design/brand/icons/ devient un composant react-native-svg.
// « currentColor » suit la couleur passée au composant ; l'accent ocre reste fixe.

const TAGS = { svg: 'Svg', path: 'Path', circle: 'Circle', ellipse: 'Ellipse', rect: 'Rect', g: 'G' };
// Sur la balise <svg>, la taille et l'accessibilité viennent des props du composant.
const DROPPED_SVG_ATTRIBUTES = new Set(['xmlns', 'role', 'aria-label', 'width', 'height']);

function camel(name) {
  return name.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
}

function pascal(name) {
  const c = camel(name);
  return c.charAt(0).toUpperCase() + c.slice(1);
}

function toJsx(svg, file) {
  const body = svg.replace(/<title>[^<]*<\/title>/g, '').trim();
  return body.replace(
    /<(\/?)([a-zA-Z]+)((?:\s+[a-zA-Z-]+="[^"]*")*)\s*(\/?)>/g,
    (_, closing, tag, attrs, selfClosing) => {
      const component = TAGS[tag];
      if (!component)
        throw new Error(`${file} : balise <${tag}> non prise en charge par le générateur d'icônes`);
      if (closing) return `</${component}>`;
      const props = [];
      for (const [, name, value] of attrs.matchAll(/([a-zA-Z-]+)="([^"]*)"/g)) {
        if (tag === 'svg' && DROPPED_SVG_ATTRIBUTES.has(name)) continue;
        if (value === 'currentColor') props.push(`${camel(name)}={color}`);
        else props.push(`${camel(name)}=${JSON.stringify(value)}`);
      }
      if (tag === 'svg') props.push('width={size}', 'height={size}', '{...accessibility}');
      return `<${component}${props.length ? ' ' + props.join(' ') : ''}${selfClosing ? ' /' : ''}>`;
    },
  );
}

const iconFiles = readdirSync(join(brandDir, 'icons'))
  .filter((file) => file.endsWith('.svg'))
  .sort();

const iconNames = [];
let icons = `${HEADER}import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';\n\n`;
icons += `export type IconProps = {\n  /** Taille en points (largeur = hauteur). */\n  size?: number;\n  /** Couleur du trait. L'accent ocre de l'icône ne change pas. */\n  color: string;\n  /** Texte lu par le lecteur d'écran. Sans lui, l'icône est décorative. */\n  label?: string;\n};\n\n`;
icons += `function a11y(label: string | undefined) {\n  return label\n    ? ({ accessible: true, accessibilityRole: 'image', accessibilityLabel: label } as const)\n    : ({ accessible: false, importantForAccessibility: 'no' } as const);\n}\n\n`;

for (const file of iconFiles) {
  const key = file.replace(/^tribe-/, '').replace(/\.svg$/, '');
  const component = `${pascal(key)}Icon`;
  iconNames.push([camel(key), component]);
  const jsx = toJsx(readFileSync(join(brandDir, 'icons', file), 'utf8'), file);
  icons += `export function ${component}({ size = 24, color, label }: IconProps) {\n  const accessibility = a11y(label);\n  return (\n    ${jsx}\n  );\n}\n\n`;
}

icons += `export const icons = {\n${iconNames.map(([key, component]) => `  ${key}: ${component},`).join('\n')}\n} as const;\n\nexport type IconName = keyof typeof icons;\n`;
emit('src/brand/generated/icons.tsx', icons);

// --- Images -----------------------------------------------------------------

const images = [
  'app-icon.png',
  'tribe-logo.png',
  'tribe-logo@2x.png',
  'tribe-logo@3x.png',
  'tribe-logo-clair.png',
  'tribe-logo-clair@2x.png',
  'tribe-logo-clair@3x.png',
  'tribe-symbole.png',
  'tribe-symbole@2x.png',
  'tribe-symbole@3x.png',
];
for (const image of images) {
  emit(`assets/brand/${image}`, readFileSync(join(brandDir, 'logo', 'png', image)));
}

// --- Bilan ------------------------------------------------------------------

if (check && stale.length > 0) {
  console.error('Ces fichiers ne suivent plus design/brand/ :');
  for (const file of stale) console.error(`  - app/${file}`);
  console.error('Lancer « npm run brand » dans app/ et commiter le résultat.');
  process.exit(1);
}
if (check) console.log('Les fichiers de marque sont à jour.');
