// Vérifie les fichiers de référentiel (data/referentiels/*.json et examples/*.json).
// Usage : node tools/validate.mjs        (code de sortie 1 s'il y a des erreurs)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const NIVEAUX = ['6e', '5e', '4e', '3e', '2de', '1re-spe', '1re-tech', '1re-sci', 'Tle-comp', 'Tle-spe', 'Tle-exp'];
export const DOMAINES = ['nc', 'eg', 'dp', 'pf', 'pi'];
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function validatePack(p, label) {
  const errs = [];
  const err = (m) => errs.push(`${label} : ${m}`);
  const uniq = (arr, what) => {
    const seen = new Set();
    for (const x of arr) {
      if (!x.id) err(`${what} sans id`);
      else if (seen.has(x.id)) err(`${what} : id en double « ${x.id} »`);
      seen.add(x.id);
    }
    return seen;
  };
  if (p.schema !== 'progression-referentiel/1') err('schema doit valoir progression-referentiel/1');
  if (!p.id) err('id manquant');
  if (!p.nom) err('nom manquant');
  if (p.niveau !== '*' && !NIVEAUX.includes(p.niveau)) err(`niveau invalide « ${p.niveau} »`);
  for (const k of ['sources', 'themes', 'automatismes', 'groupes', 'demonstrations'])
    if (!Array.isArray(p[k])) err(`${k} doit être un tableau`);
  if (errs.length) return errs;
  for (const s of p.sources) {
    if (!s.titre) err('source sans titre');
    if (s.url && !/^https:\/\//.test(s.url)) err(`source « ${s.titre} » : l'adresse doit commencer par https://`);
  }
  const themeIds = uniq(p.themes, 'thème');
  for (const t of p.themes) {
    if (!DOMAINES.includes(t.dom)) err(`thème ${t.id} : domaine « ${t.dom} » inconnu (${DOMAINES.join(', ')})`);
    if (!t.nom) err(`thème ${t.id} sans nom`);
    uniq(t.objectifs || [], `objectif de ${t.id}`);
    for (const o of t.objectifs || []) if (!o.texte) err(`objectif ${o.id} sans texte`);
  }
  const autoIds = uniq(p.automatismes, 'automatisme');
  for (const a of p.automatismes) {
    if (!DOMAINES.includes(a.dom)) err(`automatisme ${a.id} : domaine « ${a.dom} » inconnu`);
    if (!a.label) err(`automatisme ${a.id} sans libellé`);
  }
  uniq(p.groupes, 'regroupement');
  for (const g of p.groupes)
    for (const id of g.automatismes || [])
      if (!autoIds.has(id)) err(`regroupement ${g.id} : automatisme inconnu « ${id} »`);
  uniq(p.demonstrations, 'démonstration');
  for (const d of p.demonstrations) {
    if (!d.texte) err(`démonstration ${d.id} sans texte`);
    if (d.theme && !themeIds.has(d.theme)) err(`démonstration ${d.id} : thème inconnu « ${d.theme} »`);
  }
  if (p.proposition) {
    const q = p.proposition;
    if (!Array.isArray(q.sequences) || !q.sequences.length) err('proposition.sequences doit être un tableau non vide');
    else {
      const seqIds = uniq(q.sequences, 'séquence de la proposition');
      for (const s of q.sequences) {
        if (!s.titre) err(`proposition : séquence ${s.id} sans titre`);
        if (!(s.semaines >= 1 && s.semaines <= 20)) err(`proposition : séquence ${s.id} : semaines doit être entre 1 et 20`);
        for (const t of s.themes || []) if (!themeIds.has(t)) err(`proposition : séquence ${s.id} : thème inconnu « ${t} »`);
        for (const r of [...(s.prerequis || []), ...(s.reprise ? [s.reprise] : [])])
          if (!seqIds.has(r)) err(`proposition : séquence ${s.id} : référence inconnue « ${r} »`);
      }
      for (const f of q.fils || []) {
        if (!f.nom) err('proposition : fil rouge sans nom');
        for (const t of f.themes || []) if (!themeIds.has(t)) err(`proposition : fil « ${f.nom} » : thème inconnu « ${t} »`);
      }
      for (const a of q.automatismes || []) {
        if (!autoIds.has(a.id)) err(`proposition : automatisme inconnu « ${a.id} »`);
        if (a.seq && !seqIds.has(a.seq)) err(`proposition : automatisme ${a.id} : séquence inconnue « ${a.seq} »`);
      }
      const total = q.sequences.reduce((n, s) => n + s.semaines, 0);
      if (total > 40) err(`proposition : ${total} semaines au total (maximum 40)`);
    }
  }
  return errs;
}

export function loadReferentiels() {
  const dir = path.join(root, 'data', 'referentiels');
  const packs = [];
  const errs = [];
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json')).sort()) {
    let p;
    try { p = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); }
    catch (e) { errs.push(`${f} : JSON invalide (${e.message})`); continue; }
    errs.push(...validatePack(p, f));
    if (f !== `${p.id}.json`) errs.push(`${f} : le nom du fichier doit être ${p.id}.json`);
    if (p.id !== `officiel-${p.niveau}`) errs.push(`${f} : l'id d'un référentiel officiel doit être officiel-<niveau>`);
    packs.push(p);
  }
  const exDir = path.join(root, 'examples');
  if (fs.existsSync(exDir))
    for (const f of fs.readdirSync(exDir).filter((x) => x.endsWith('.json'))) {
      try { errs.push(...validatePack(JSON.parse(fs.readFileSync(path.join(exDir, f), 'utf8')), `examples/${f}`)); }
      catch (e) { errs.push(`examples/${f} : JSON invalide (${e.message})`); }
    }
  return { packs, errs };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { packs, errs } = loadReferentiels();
  if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
  for (const p of packs)
    console.log(`${p.niveau.padEnd(9)} ${p.statut.padEnd(20)} ${p.themes.length} thèmes, ${p.automatismes.length} automatismes, ${p.demonstrations.length} démonstrations, proposition : ${p.proposition ? p.proposition.sequences.length + ' séquences' : p.themes.length ? 'générée à partir des thèmes' : 'impossible (aucun thème)'}`);
  console.log('Référentiels valides.');
}
