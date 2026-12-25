// Rubrique Prière : toutes les prières, leur statut et leurs preuves.

import { h, icon, fold, mainHead, subHead, menu } from './ui.js';
import { LANG } from './i18n.js';
import { getSurah, surahs } from './quran.js';
import { SECTIONS, STATUS, COLLECTIONS, GRADES } from './salat.js';

const COLUMN = { fr: 0, tr: 1, en: 2, ar: 3 }[LANG];
export const L = (texts) => texts?.[COLUMN];

/** Verset : texte arabe et sens, lus dans le Coran de l'app. */
async function verseProof(box, ref) {
  const [s, a] = ref.split(':').map(Number);
  try {
    const [all, verses] = await Promise.all([surahs(), getSurah(s)]);
    const verse = verses[a - 1];
    box.replaceChildren(
      h('p', { class: 'dhikr-ar', lang: 'ar', dir: 'rtl' }, verse.text.replace(/<span.*?<\/span>/g, '').replace(/<[^>]+>/g, '')),
      verse.meaning && h('p', {}, verse.meaning),
      h('a', { class: 'proof-ref', href: `#/coran/${s}/${a}` }, `${all[s - 1].name}, verset ${a}`));
  } catch {
    box.replaceChildren(h('a', { class: 'proof-ref', href: `#/coran/${s}/${a}` }, `${ref}`), h('p', { class: 'muted' }, 'Verset indisponible sans connexion.'));
  }
}

export function hadithProof({ h: texts, s: [book, number], g }) {
  return h('div', { class: 'proof' },
    h('p', { class: 'dhikr-ar', lang: 'ar', dir: 'rtl' }, texts[3]),
    LANG !== 'ar' && h('p', {}, L(texts)),
    h('p', { class: g === 'weak' || g === 'disputed' ? 'proof-ref doubtful' : 'proof-ref' }, `${L(COLLECTIONS[book])} ${number} · ${L(GRADES[g])}`));
}

export function proofList(list) {
  const content = h('div', { class: 'proofs' });
  return h('details', {
    class: 'proof-box',
    ontoggle: (e) => {
      if (!e.currentTarget.open || content.childElementCount) return;
      for (const p of list) {
        if (p.h) { content.append(hadithProof(p)); continue; }
        const box = h('div', { class: 'proof verse-proof' }, h('p', { class: 'muted' }, 'Chargement…'));
        content.append(box);
        verseProof(box, p.q);
      }
    },
  }, h('summary', {}, `Preuves (${list.length})`, icon('next')), content);
}

const card = (c) => h('article', { class: 'card salat' },
  h('header', {}, h('h3', {}, L(c.n)), c.r && h('span', { class: 'rakat num' }, `${c.r} rak‘as`)),
  h('span', { class: `status ${c.st}` }, L(STATUS[c.st])),
  h('p', {}, L(c.w)),
  c.link && h('a', { href: c.link }, 'Voir l’invocation'),
  c.p && proofList(c.p));

const NOTE = 'Les numéros, textes arabes et degrés des hadiths ont été contrôlés dans une base de hadiths. Les traductions en rendent le sens et n’ont pas été relues par un enseignant. Pour ta pratique, suis ton école et une personne de science.';
const SYMBOLS = { fard: 'rug', cases: 'route', rawatib: 'repeat', night: 'moon', day: 'sun', special: 'star', sujud: 'prayer', forbidden: 'close' };
const names = (s) => s.cards.map((c) => L(c.n).replace(/ \(.*\)$/, '')).join(', ');

/** Une famille de prières, sur sa propre page. */
function sectionPage(root, section) {
  const jump = section.cards.length > 3 && h('ul', { class: 'chips' }, section.cards.map((c) => h('li', {}, h('button', {
    type: 'button', class: 'chip', onclick: () => document.getElementById(`salat-${c.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
  }, L(c.n).replace(/ \(.*\)$/, '')))));
  root.append(...[
    subHead(L(section.name), '#/priere'),
    section.intro && h('p', { class: 'lead' }, L(section.intro)),
    section.proofs && h('div', { class: 'card salat general' }, proofList(section.proofs)),
    jump,
    h('div', { class: 'rules' }, section.cards.map((c) => { const box = card(c); box.id = `salat-${c.id}`; return box; })),
    h('p', { class: 'muted note' }, NOTE),
  ].filter(Boolean));
}

export function renderSalat(root, [id] = []) {
  const section = SECTIONS.find((s) => s.id === id);
  if (section) { sectionPage(root, section); return; }

  const list = h('div', {});
  const draw = (query = '') => {
    const q = fold(query);
    if (!q) {
      list.replaceChildren(menu(SECTIONS.map((s) => ({ href: `#/priere/${s.id}`, icon: SYMBOLS[s.id], title: L(s.name), detail: names(s) || null, count: s.cards.length || null }))));
      return;
    }
    const found = SECTIONS.flatMap((s) => s.cards).filter((c) => [L(c.n), L(c.w), L(STATUS[c.st]), c.n[3]].some((x) => fold(x).includes(q)));
    list.replaceChildren(found.length ? h('div', { class: 'rules' }, found.map(card)) : h('p', { class: 'state' }, `Aucune prière pour « ${query} ».`));
  };
  root.append(
    mainHead('Prière'),
    h('input', { type: 'search', class: 'field search', placeholder: 'Chercher une prière', 'aria-label': 'Chercher une prière', oninput: (e) => draw(e.target.value) }),
    list,
    h('p', { class: 'muted note' }, NOTE));
  draw();
}
