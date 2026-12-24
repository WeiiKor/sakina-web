import { h, ar, icon, segmented, fold, openPanel, closePanel, loading, failure } from './ui.js';
import { settings, save } from './store.js';
import { LANG, OWN_NAME } from './i18n.js';
import { CATEGORIES, RULES } from './tajwid-rules.js';
import { surahs, getVerse, versePhonetic } from './quran.js';
import { verseText } from './quran-view.js';
import { recite } from './recitation.js';

const LANGS = [['fr', OWN_NAME], ['ar', 'العربية'], ['both', 'Les deux']];

/** Volet : le verset de l'exemple, sans quitter la page. */
async function openVerse(ref) {
  const [id, ayah] = ref.split(':').map(Number);
  const body = h('div', { class: 'stack example-verse' }, loading());
  openPanel(`Verset ${ref}`, body);
  try {
    const [all, verse] = await Promise.all([surahs(), getVerse(ref)]);
    const surah = all[id - 1];
    body.replaceChildren(...[
      h('h3', {}, `${surah.name}, verset ${ayah}`),
      verseText(verse),
      LANG !== 'ar' && h('p', { class: 'phonetic', lang: 'ar-Latn' }, versePhonetic(verse)),
      verse.meaning && h('p', { class: 'translation' }, verse.meaning),
      h('div', { class: 'row wrap' },
        h('button', { type: 'button', class: 'btn primary', onclick: () => recite(surah, ayah, ayah) }, icon('play'), 'Écouter le verset'),
        h('a', { class: 'btn', href: `#/coran/${id}/${ayah}`, onclick: closePanel }, 'Ouvrir dans le Coran')),
    ].filter(Boolean));
  } catch {
    body.replaceChildren(failure('Impossible de charger ce verset. Vérifie la connexion.', () => openVerse(ref)));
  }
}

function example([text, ref], rule) {
  const color = rule.color ? `color:var(--tj-${rule.id})` : null;
  // Les voyelles qui suivent le crochet appartiennent à la dernière lettre colorée.
  const pieces = text.replace(/\](\p{M}+)/gu, '$1]').split(/(\[[^\]]+\])/).filter(Boolean).map((p) =>
    p.startsWith('[') ? h('span', { style: color, class: rule.color ? null : 'mark' }, p.slice(1, -1)) : p);
  return h('button', { type: 'button', class: 'example', onclick: () => openVerse(ref), 'aria-label': `Voir le verset ${ref}` },
    h('span', { class: 'quran', lang: 'ar', dir: 'rtl' }, pieces),
    h('span', { class: 'ref' }, ref));
}

/** Fiche d'une règle, dans la langue choisie. Sert aussi au volet ouvert depuis le Coran. */
export function ruleCard(rule, lang = settings.tajwidLang) {
  const fr = lang !== 'ar';
  const arabic = lang !== 'fr';
  const beatsAr = rule.beatsFr && rule.beatsFr
    .replace('2 temps, ou 4 à 5 devant hamza', 'حركتان، أو ٤ إلى ٥ قبل الهمز')
    .replace('2, 4 ou 6 temps', '٢ أو ٤ أو ٦ حركات')
    .replace('4 ou 5 temps', '٤ أو ٥ حركات')
    .replace('6 temps', '٦ حركات')
    .replace('2 temps', 'حركتان');

  return h('article', { class: 'rule', id: `rule-${rule.id}` },
    h('header', {},
      rule.sign
        ? h('span', { class: 'sign', lang: 'ar', dir: 'rtl' }, rule.sign)
        : rule.color && h('span', { class: 'swatch', style: `background:var(--tj-${rule.id})` }),
      h('div', { class: 'rule-names' },
        fr && h('h3', {}, rule.fr),
        fr && rule.sub && h('p', { class: 'muted' }, rule.sub),
        !fr && h('h3', { lang: 'ar', dir: 'rtl', class: 'ar' }, rule.ar)),
      fr && ar(rule.ar, 'rule-ar')),
    fr && h('p', {}, rule.dfr),
    arabic && h('p', { lang: 'ar', dir: 'rtl', class: 'ar' }, rule.dar),
    (rule.letters || rule.beats) && h('dl', { class: 'facts', dir: fr ? null : 'rtl' },
      rule.letters && h('div', {},
        h('dt', {}, fr ? 'Lettres' : 'الحروف'),
        h('dd', { class: 'ar', dir: fr && /[a-zışğ]/i.test(rule.letters) ? 'ltr' : 'rtl' }, fr ? rule.letters : rule.lettersAr || rule.letters)),
      rule.beats && h('div', {}, h('dt', {}, fr ? 'Durée' : 'المقدار'), h('dd', {}, fr ? rule.beats : beatsAr))),
    rule.ex.length > 0 && h('div', { class: 'examples' }, rule.ex.map((e) => example(e, rule))));
}

export function renderTajwid(root) {
  const list = h('div', { class: 'rule-list' });
  let query = '';

  const draw = () => {
    const q = fold(query);
    const match = (r) => !q || [r.fr, r.sub, r.ar, r.dfr].some((s) => s && fold(s).includes(q));
    const arabicOnly = settings.tajwidLang === 'ar';
    const sections = CATEGORIES.map((cat) => {
      const rules = RULES.filter((r) => r.cat === cat.id && match(r));
      return rules.length > 0 && h('section', { id: `cat-${cat.id}` },
        h('h2', arabicOnly ? { lang: 'ar', dir: 'rtl', class: 'ar' } : {}, arabicOnly ? cat.ar : cat.fr),
        h('div', { class: 'rules' }, rules.map((r) => ruleCard(r))));
    }).filter(Boolean);
    list.replaceChildren(...(sections.length ? sections : [h('p', { class: 'state' }, `Aucune règle pour « ${query} ».`)]));
  };

  const goTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  root.append(
    h('header', { class: 'page-head' },
      h('h1', {}, 'Tajwid'),
      LANG !== 'ar' && segmented('Langue des explications', LANGS, settings.tajwidLang, (v) => { save({ tajwidLang: v }); draw(); })),
    h('section', { class: 'legend', 'aria-label': 'Légende des couleurs' },
      RULES.filter((r) => r.color).map((r) => h('button', {
        type: 'button',
        onclick: () => { if (query) { query = search.value = ''; draw(); } goTo(`rule-${r.id}`); },
      }, h('span', { class: 'dot', style: `background:var(--tj-${r.id})` }), r.fr))),
    h('p', { class: 'muted note' }, 'Ces couleurs sont celles du texte dans la rubrique Coran. Les fiches sans pastille décrivent des règles non colorées dans le texte. Lecture de Hafs d’après ‘Asim.'));

  if (LANG === 'tr' || LANG === 'en') root.append(h('p', { class: 'muted note' }, 'Traduction automatique, non relue'));

  const search = h('input', {
    type: 'search', class: 'field', placeholder: 'Chercher une règle', 'aria-label': 'Chercher une règle',
    oninput: (e) => { query = e.target.value; draw(); },
  });
  root.append(search, list);
  draw();
}
