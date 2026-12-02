// Assemble l'outil en UN SEUL fichier HTML (dist/index.html) : styles, code et référentiels inclus.
// Ce fichier fonctionne tel quel hors connexion (double-clic) et sur GitHub Pages.
// Usage : node tools/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadReferentiels } from './validate.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8');

const { packs, errs } = loadReferentiels();
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }

const js = read('src', 'app.js');
if (/<\/script/i.test(js)) { console.error('app.js contient « </script » : à écrire <\\/script'); process.exit(1); }

const data = 'window.REFERENTIELS_OFFICIELS=' + JSON.stringify(packs).replace(/</g, '\\u003c') + ';';
const stamp = new Date().toISOString().slice(0, 10);
const html = read('src', 'template.html')
  .replace('/*INLINE_CSS*/', () => read('src', 'style.css'))
  .replace('/*INLINE_DATA*/', () => data)
  .replace('/*INLINE_JS*/', () => js)
  .replace('__BUILD_DATE__', stamp);

fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
fs.writeFileSync(path.join(root, 'dist', 'index.html'), html);
fs.writeFileSync(path.join(root, 'dist', '.nojekyll'), '');
console.log(`dist/index.html écrit (${(html.length / 1024).toFixed(0)} Ko, ${packs.length} référentiels, build ${stamp}).`);
