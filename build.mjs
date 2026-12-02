// Assemble src/*.html into index.html.
// Usage: node build.mjs
// Raccourcis utilisés dans les fichiers de chapitre :
//   [[reponse|autre reponse]]            -> champ de texte avec ses réponses acceptées
//   ==mot==                              -> mot surligné (marqueur)
//   ++fin++                              -> terminaison surlignée (tableaux de conjugaison)
//   {{ic:gare}}                          -> pictogramme
//   {{pict:gare:la gare}}                -> carte pictogramme + légende
//   {{qpict:gare:la gare|gare}}          -> carte pictogramme + champ de réponse
//   {{intrus:parking|explication|a,b,c}} -> une ligne « trouve l’intrus »
//   {{libre:consigne|exemple|point;point}} -> phrase libre avec exemple
//   {{bimg:sur}}                         -> un petit schéma balle + caisse (sur, sous, dans, devant…)
//   {{balles}} et {{plan}}               -> schémas générés plus bas
// Dans [[a|b|~c]] : a et b sont acceptés ; ~c est accepté mais signalé (ex. article oublié).
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const src = join(root, 'src');
const read = (f) => readFileSync(join(src, f), 'utf8');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const ic = (n) => `<svg class="ic" aria-hidden="true" focusable="false"><use href="#ic-${n}"/></svg>`;

/* ---------- Schéma : la balle et la caisse ---------- */
// Chaque cellule : légende, caisse [x, y], balles [[cx, cy, r]], ordre (la balle est devant ou derrière)
const CELLS = [
  { k: 'gauche', t: '<b>à gauche de</b> la caisse', box: [68, 36], balls: [[36, 53, 9]] },
  { k: 'droite', t: '<b>à droite de</b> la caisse', box: [18, 36], balls: [[92, 53, 9]] },
  { k: 'sur', t: '<b>sur</b> la caisse', box: [43, 46], balls: [[60, 37, 9]] },
  { k: 'sous', t: '<b>sous</b> la caisse', box: [43, 8], balls: [[60, 60, 9]] },
  { k: 'dans', t: '<b>dans</b> la caisse', box: [38, 24], balls: [[55, 41, 8]], inside: true },
  { k: 'entre', t: 'la caisse est <b>entre</b> les balles', box: [43, 36], balls: [[17, 53, 9], [103, 53, 9]] },
  { k: 'cote', t: '<b>à côté de</b> la caisse', box: [30, 36], balls: [[78, 61, 9]], touch: true },
  { k: 'autour', t: 'les balles sont <b>autour de</b> la caisse', box: [43, 26], balls: [[60, 9, 5], [90, 17, 5], [101, 43, 5], [90, 69, 5], [60, 77, 5], [30, 69, 5], [19, 43, 5], [30, 17, 5]] },
  { k: 'devant', t: '<b>devant</b> la caisse', box: [41, 22], balls: [[53, 56, 10]], front: true },
  { k: 'derriere', t: '<b>derrière</b> la caisse', box: [38, 32], balls: [[72, 38, 10]], behind: true },
  { k: 'pres', t: '<b>près de</b> la caisse', box: [26, 36], balls: [[88, 53, 9]] },
  { k: 'loin', t: '<b>loin de</b> la caisse', box: [4, 36], balls: [[110, 53, 9]] }
];
function dessinCellule(c) {
  const B = 34; // côté de la caisse
  const [bx, by] = c.box;
  const caisse = `<rect class="b-caisse" x="${bx}" y="${by}" width="${B}" height="${B}"/>`;
  const rondes = c.balls.map(([x, y, r]) => `<circle class="b-balle" cx="${x}" cy="${y}" r="${r}"/>`).join('');
  return c.behind ? rondes + caisse : caisse + rondes;
}
function balles() {
  return (
    '<div class="balles" role="group" aria-label="Douze schémas : une balle et une caisse">' +
    CELLS.map((c) => `<figure class="balle"><svg viewBox="0 0 120 84" role="img" aria-hidden="true" focusable="false">${dessinCellule(c)}</svg><figcaption>${c.t}</figcaption></figure>`).join('') +
    '</div>'
  );
}
// Petit schéma isolé pour un exercice (la légende ne donne pas la réponse)
function bimg(k) {
  const c = CELLS.find((x) => x.k === k);
  if (!c) throw new Error('bimg inconnu : ' + k);
  return `<svg class="bimg" viewBox="0 0 120 84" role="img" aria-label="Schéma : une balle rouge et une caisse" focusable="false">${dessinCellule(c)}</svg>`;
}

/* ---------- Schéma : le plan de la rue ---------- */
function plan() {
  const H = 118; // largeur d’un bâtiment
  const haut = [
    ['poste', 'la poste', 12, 118], ['banque', 'la banque', 138, 118], ['pharmacie', 'la pharmacie', 264, 118],
    ['cinema', 'le cinéma', 390, 118], ['musee', 'le musée', 516, 118], ['ecole', 'l’école', 708, 100]
  ];
  const bas = [
    ['gare', 'la gare', 12, 118], ['parc', 'le parc', 138, 244], ['hopital', 'l’hôpital', 390, 118],
    ['supermarche', 'le supermarché', 516, 118], ['boulangerie', 'la boulangerie', 708, 100]
  ];
  const bat = ([n, label, x, w], y, h) => {
    const cx = x + w / 2;
    const classe = n === 'parc' ? 'pl-bat pl-parc' : 'pl-bat';
    return (
      `<rect class="${classe}" x="${x}" y="${y}" width="${w}" height="${h}" rx="2"/>` +
      `<use class="pl-ic" href="#ic-${n}" x="${cx - 24}" y="${y + 14}" width="48" height="48"/>` +
      `<text class="pl-nom" x="${cx}" y="${y + h - 22}" text-anchor="middle">${label}</text>`
    );
  };
  return (
    '<div class="plan-ville">' +
    '<svg viewBox="0 0 820 440" role="img" aria-label="Plan de la rue Victor-Hugo. En haut, de gauche à droite : la poste, la banque, la pharmacie, le cinéma, le musée, puis la rue Pasteur, puis l’école. En bas, de gauche à droite : la gare, le parc, l’hôpital, le supermarché, puis la rue Pasteur, puis la boulangerie. L’aéroport est à quinze kilomètres, à droite du plan.">' +
    '<rect class="pl-rue" x="0" y="188" width="820" height="68"/>' +
    '<rect class="pl-rue" x="642" y="0" width="58" height="440"/>' +
    '<path class="pl-axe" d="M0 222H640"/>' +
    haut.map((b) => bat(b, 52, 122)).join('') +
    bas.map((b) => bat(b, 268, 130)).join('') +
    '<text class="pl-rue-nom" x="150" y="228">rue Victor-Hugo</text>' +
    '<text class="pl-rue-nom" transform="translate(677 118) rotate(-90)" text-anchor="middle">rue Pasteur</text>' +
    '<text class="pl-rue-nom" transform="translate(677 360) rotate(-90)" text-anchor="middle">rue Pasteur</text>' +
    '<text class="pl-air" x="712" y="214">vers l’aéroport</text><text class="pl-air" x="712" y="236">→ 15 km</text>' +
    '</svg></div>'
  );
}

/* ---------- Réponses d’un pictogramme ---------- */
// « la gare|le train » -> « la gare|le train|une gare|un train|~gare|~train »
// (un / une : acceptés aussi ; « ~mot » : mot sans article, accepté mais signalé)
const INDEF = {
  'l’école': 'une école', 'l’église': 'une église', 'l’usine': 'une usine', 'l’enveloppe': 'une enveloppe',
  'l’hôpital': 'un hôpital', 'l’hôtel': 'un hôtel', 'l’opéra': 'un opéra', 'l’aéroport': 'un aéroport'
};
function reponsesPict(rep) {
  const base = rep.split('|').map((s) => s.trim());
  const indef = [];
  const nus = [];
  for (const r of base) {
    if (INDEF[r]) { indef.push(INDEF[r]); nus.push('~' + r.slice(2)); }
    else if (r.startsWith('le ')) { indef.push('un ' + r.slice(3)); nus.push('~' + r.slice(3)); }
    else if (r.startsWith('la ')) { indef.push('une ' + r.slice(3)); nus.push('~' + r.slice(3)); }
    else throw new Error('qpict : article manquant dans « ' + r + ' »');
  }
  return [...base, ...indef, ...nus].join('|');
}

let libreN = 0;
function expand(html) {
  return html
    .replace(/\{\{pict:([a-z]+):([^}]+)\}\}/g, (_, n, label) => `<figure class="pict">${ic(n)}<figcaption>${label}</figcaption></figure>`)
    .replace(/\{\{qpict:([a-z]+):([^}]+)\}\}/g, (_, n, rep) => `<figure class="pict pict-q">${ic(n)}<figcaption>[[${reponsesPict(rep)}]]</figcaption></figure>`)
    .replace(/\{\{bimg:([a-z]+)\}\}/g, (_, k) => bimg(k))
    .replace(/\{\{ic:([a-z]+)\}\}/g, (_, n) => ic(n))
    .replace(/\{\{intrus:([^|}]+)\|([^|}]*)\|([^}]+)\}\}/g, (_, rep, why, mots) =>
      `<li data-rep="${esc(rep)}" data-why="${esc(why)}"><div class="choix" role="group" aria-label="Quel mot est l’intrus ?">` +
      mots.split(',').map((m) => `<button type="button">${m.trim()}</button>`).join('') +
      '</div><p class="intrus-retour" aria-live="polite"></p></li>')
    .replace(/\{\{libre:([^|}]+)\|([^|}]+)\|([^}]+)\}\}/g, (_, consigne, exemple, points) => {
      const id = `libre-${++libreN}`;
      return (
        `<div class="libre"><p class="libre-q" id="${id}-q">${consigne}</p>` +
        `<textarea id="${id}" rows="2" aria-labelledby="${id}-q" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea>` +
        `<button type="button" class="lien libre-voir" aria-expanded="false" aria-controls="${id}-ex">Voir un exemple</button>` +
        `<div class="libre-ex" id="${id}-ex" hidden><p class="libre-modele">${exemple}</p><p class="verif-t">À vérifier dans ta phrase :</p><ul class="verif">` +
        points.split(';').map((p) => `<li>${p.trim()}</li>`).join('') +
        '</ul></div></div>'
      );
    })
    .replace('{{balles}}', balles())
    .replace('{{plan}}', plan());
}

const files = readdirSync(src).filter((f) => /^\d\d-.*\.html$/.test(f)).sort();

const chapitres = [];
let corps = '';
for (const f of files) {
  let html = expand(read(f));
  const m = html.match(/<section class="chap" id="([^"]+)" data-titre="([^"]+)" data-resume="([^"]+)"/);
  if (m) chapitres.push({ id: m[1], titre: m[2], resume: m[3] });
  html = html
    .replace(/\[\[([^\]]+)\]\]/g, (_, rep) => {
      const longest = Math.max(...rep.split('|').filter((s) => !s.startsWith('~')).map((s) => s.length));
      const size = Math.max(3, longest + 1);
      return `<input class="trou" type="text" data-rep="${esc(rep)}" size="${size}" aria-label="Réponse" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">`;
    })
    .replace(/==([^=\n]+?)==/g, '<mark>$1</mark>')
    .replace(/\+\+([^+\n]+?)\+\+/g, '<b class="fin">$1</b>');
  corps += html + '\n';
}

const rail = chapitres
  .map(
    (c, i) =>
      `        <li><a href="#${c.id}"><span class="n">${i + 1}</span><span class="t">${c.titre}</span></a>` +
      `<label class="rev"><input type="checkbox" data-chap="${c.id}" aria-label="Chapitre révisé : ${esc(c.titre)}"><span class="coche" aria-hidden="true"></span></label></li>`
  )
  .join('\n');

const sommaire = chapitres
  .map(
    (c, i) =>
      `        <li><a href="#${c.id}"><span class="n">${i + 1}</span><span class="st"><strong>${c.titre}</strong><span>${c.resume}</span></span></a></li>`
  )
  .join('\n');

let page = read('_head.html').replace('<!--ICONES-->', read('_icons.html')).replace('<!--RAIL-->', rail).replace('<!--SOMMAIRE-->', sommaire);
page += corps + read('_foot.html');
page = page.replace(/­/g, '');

writeFileSync(join(root, 'index.html'), page);
console.log(`index.html écrit : ${chapitres.length} chapitres, ${(page.length / 1024).toFixed(0)} Ko`);
