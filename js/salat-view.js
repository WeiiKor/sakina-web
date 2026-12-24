// Rubrique Prière : toutes les prières, leur statut et leurs preuves.

import { h, icon, fold } from './ui.js';
import { LANG } from './i18n.js';
import { getSurah, surahs } from './quran.js';
import { SECTIONS, STATUS, COLLECTIONS, GRADES } from './salat.js';

const COLUMN = { fr: 0, tr: 1, en: 2, ar: 3 }[LANG];
const L = (texts) => texts?.[COLUMN];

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

function hadithProof({ h: texts, s: [book, number], g }) {
  return h('div', { class: 'proof' },
    h('p', { class: 'dhikr-ar', lang: 'ar', dir: 'rtl' }, texts[3]),
    LANG !== 'ar' && h('p', {}, L(texts)),
    h('p', { class: g === 'weak' || g === 'disputed' ? 'proof-ref doubtful' : 'proof-ref' }, `${L(COLLECTIONS[book])} ${number} · ${L(GRADES[g])}`));
}

function proofs(list) {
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
  c.p && proofs(c.p));

export function renderSalat(root) {
  const list = h('div', {});
  const draw = (query = '') => {
    const q = fold(query);
    const shown = SECTIONS.map((s) => {
      const cards = s.cards.filter((c) => !q || [L(c.n), L(c.w), L(STATUS[c.st]), c.n[3]].some((x) => fold(x).includes(q)));
      if (q && !cards.length) return null;
      return h('section', { class: 'salat-section', id: `salat-${s.id}` }, h('h2', {}, L(s.name)),
        !q && s.intro && h('p', { class: 'muted' }, L(s.intro)),
        !q && s.proofs && h('div', { class: 'card salat' }, proofs(s.proofs)),
        cards.length > 0 && h('div', { class: 'rules' }, cards.map(card)));
    }).filter(Boolean);
    list.replaceChildren(...(shown.length ? shown : [h('p', { class: 'state' }, `Aucune prière pour « ${query} ».`)]));
  };
  root.append(
    h('header', { class: 'page-head' }, h('h1', {}, 'Prière')),
    h('div', { class: 'legend' }, SECTIONS.map((s) => h('button', { type: 'button', onclick: () => document.getElementById(`salat-${s.id}`)?.scrollIntoView({ behavior: 'smooth' }) }, L(s.name)))),
    h('input', { type: 'search', class: 'field', placeholder: 'Chercher une prière', 'aria-label': 'Chercher une prière', oninput: (e) => draw(e.target.value) }),
    list,
    h('p', { class: 'muted note' }, 'Les numéros, textes arabes et degrés des hadiths ont été contrôlés dans une base de hadiths. Les traductions en rendent le sens et n’ont pas été relues par un enseignant. Pour ta pratique, suis ton école et une personne de science.'));
  draw();
}
