import { h, ar, icon, fold, openPanel, closePanel, loading, failure, mainHead, subHead, menu, part } from './ui.js';
import { settings } from './store.js';
import { LANG } from './i18n.js';
import { explainPicker } from './settings-view.js';
import { CATEGORIES, RULES } from './tajwid-rules.js';
import { surahs, getVerse, versePhonetic } from './quran.js';
import { verseText } from './quran-view.js';
import { recite, playList, toggle, isCurrent } from './recitation.js';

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

const VOICE = 'Mishary Alafasy';
const exampleId = (rule, index) => `ex-${rule.id}-${index}`;

/** Exemples d'une règle, extraits de la récitation continue : la règle s'entend comme dans le verset. */
const clips = (rule) => rule.ex.map(([text, ref, clip], i) => {
  const [surah, ayah] = ref.split(':').map((n) => n.padStart(3, '0'));
  return { title: `${settings.tajwidLang === 'ar' ? rule.ar : rule.fr} · ${ref}`, url: `https://verses.quran.com/Alafasy/mp3/${surah}${ayah}.mp3`, clip, mark: exampleId(rule, i) };
});

function example([text, ref], rule, index) {
  const color = rule.color ? `color:var(--tj-${rule.id})` : null;
  // Les voyelles qui suivent le crochet appartiennent à la dernière lettre colorée.
  const pieces = text.replace(/\](\p{M}+)/gu, '$1]').split(/(\[[^\]]+\])/).filter(Boolean).map((p) =>
    p.startsWith('[') ? h('span', { style: color, class: rule.color ? null : 'mark' }, p.slice(1, -1)) : p);
  const id = exampleId(rule, index);
  return h('span', { class: 'example', id },
    h('button', {
      type: 'button', class: 'icon-btn', 'aria-label': 'Écouter l’exemple',
      onclick: () => { if (isCurrent(id)) toggle(); else playList([clips(rule)[index]], 0, VOICE); },
    }, icon('play')),
    h('button', { type: 'button', class: 'example-open', onclick: () => openVerse(ref), 'aria-label': `Voir le verset ${ref}` },
      h('span', { class: 'quran', lang: 'ar', dir: 'rtl' }, pieces),
      h('span', { class: 'ref' }, ref)));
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
    rule.ex.length > 0 && h('div', { class: 'examples' }, rule.ex.map((e, i) => example(e, rule, i))));
}

const COLOURED = RULES.filter((r) => r.color);
const FROM_MACHINE = LANG === 'tr' || LANG === 'en';

/** Une famille de règles, sur sa propre page. */
function categoryPage(root, cat) {
  const list = h('div', { class: 'rules' });
  const draw = () => {
    list.replaceChildren(...RULES.filter((r) => r.cat === cat.id).map((r) => ruleCard(r)));
    title.replaceChildren(settings.tajwidLang === 'ar' ? cat.ar : cat.fr);
  };
  const listenAll = () => playList(RULES.filter((r) => r.cat === cat.id).flatMap(clips), 0, VOICE);
  const head = subHead(cat.fr, '#/tajwid');
  const title = head.querySelector('h1');
  root.append(head, h('div', { class: 'under-head' }, explainPicker(draw)),
    h('div', { class: 'listen-row' }, h('button', { type: 'button', class: 'btn', onclick: listenAll }, icon('play'), 'Écouter tous les exemples')), list, FROM_MACHINE ? h('p', { class: 'muted note' }, 'Traduction automatique, non relue') : '');
  draw();
}

export function renderTajwid(root, [id] = []) {
  const cat = CATEGORIES.find((c) => c.id === id);
  if (cat) { categoryPage(root, cat); return; }

  let query = '';
  const body = h('div', { class: 'parts' });
  const draw = () => {
    const lang = settings.tajwidLang;
    const name = (x) => (lang === 'ar' ? x.ar : x.fr);
    const q = fold(query);
    if (q) {
      const found = RULES.filter((r) => [r.fr, r.sub, r.ar, r.dfr].some((s) => s && fold(s).includes(q)));
      body.replaceChildren(found.length ? h('div', { class: 'rules' }, found.map((r) => ruleCard(r))) : h('p', { class: 'state' }, `Aucune règle pour « ${query} ».`));
      return;
    }
    body.replaceChildren(
      part('Les règles', null, menu(CATEGORIES.map((c) => {
        const rules = RULES.filter((r) => r.cat === c.id);
        return { href: `#/tajwid/${c.id}`, title: name(c), detail: lang === 'both' ? c.ar : rules.map(name).join(', '), count: rules.length };
      }))),
      part('Les couleurs du Coran', 'Touche une couleur pour lire sa règle.', h('div', { class: 'legend' }, COLOURED.map((r) => h('button', {
        type: 'button', onclick: () => openPanel('Règle de tajwid', ruleCard(r)),
      }, h('span', { class: 'dot', style: `background:var(--tj-${r.id})` }), name(r))))),
      h('p', { class: 'muted note' }, 'Lecture de Hafs d’après ‘Asim.'));
  };
  root.append(
    mainHead('Tajwid'),
    h('div', { class: 'under-head' }, explainPicker(draw)),
    h('input', {
      type: 'search', class: 'field search', placeholder: 'Chercher une règle', 'aria-label': 'Chercher une règle',
      oninput: (e) => { query = e.target.value; draw(); },
    }), body);
  draw();
}
