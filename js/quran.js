// Texte du Coran et traductions, livrés avec l'app (data/coran-*.json, fabriqués par tools/coran.pl), et analyse du balisage tajwid.

import { fetchJSON } from './ui.js';
import { removeItems } from './store.js';
import { RULE_BY_ID } from './tajwid-rules.js';
import { phonetic } from './phonetic.js';
import { LANG, own } from './i18n.js';

let surahsPromise;
/** Liste des sourates ; `name` et `meaning` sont dans la langue de l'app. */
export const surahs = () => (surahsPromise ??= fetchJSON('data/surahs.json')
  .then((list) => list.map((s) => ({
    ...s, latin: s.name, ...{
      fr: { meaning: s.fr }, en: { meaning: s.en }, tr: { name: s.tr, meaning: s.name }, ar: { name: s.ar, meaning: s.name },
    }[LANG] || { meaning: own(s) },
  })))
  .catch((e) => { surahsPromise = null; throw e; }));

const files = new Map();
/** Un fichier du Coran : « ar », ou la langue d'une traduction. { surahs: [[verset, …], …], notes: { 's:v': note } }. */
function load(name) {
  if (!files.has(name)) files.set(name, fetchJSON(`data/coran-${name}.json`, { timeout: 60000 }).catch((e) => { files.delete(name); throw e; }));
  return files.get(name);
}

/** Versets d'une sourate, avec leur sens dans la langue de l'app. meaning : sans appels de note ; full et note : tels que publiés. */
export async function getSurah(id) {
  const [text, sense] = await Promise.all([load('ar'), LANG === 'ar' ? null : load(LANG)]);
  return text.surahs[id - 1].map((verse, i) => {
    const key = `${id}:${i + 1}`;
    const full = sense ? sense.surahs[id - 1][i] : '';
    return { key, text: verse, full, meaning: full.replace(/\[\s*\d+\s*\]/g, ''), note: sense?.notes?.[key] };
  });
}

/** Un seul verset (« 2:5 »). */
export async function getVerse(key) {
  const [id, ayah] = key.split(':').map(Number);
  return (await getSurah(id))[ayah - 1];
}

// Les versions d'avant gardaient les sourates ouvertes dans la mémoire du téléphone : elles ne servent plus.
if (!localStorage.getItem('sakina.coran-inclus')) removeItems('quran', '').then(() => localStorage.setItem('sakina.coran-inclus', '1')).catch(() => {});

/** Phonétique d'un verset : les lettres muettes sont retirées, le reste vient du texte vocalisé. */
export const versePhonetic = (verse) => phonetic(
  parseTajwid(verse.text).filter((x) => x.rule !== 'slnt').map((x) => x.text).join(''), LANG, { quran: true });
/* ---------- Analyse du tajwid ---------- */

const isMark = (c) => /\p{M}/u.test(c);
const isLetter = (c) => /\p{L}/u.test(c) && c !== 'ـ';
const THROAT = 'ءأإؤئهعحغخ';
const HAMZA_ABOVE = '\u0654';
const SUKUN = '\u0652';
const SHADDA = '\u0651';
const TANWIN = '\u064b\u064c\u064d';

// Alif suscrit après une lettre qui ne s'attache pas (dh, r, w…) : affiché avec le caractère qui tient seul,
// pour pouvoir le colorer sans sa voisine. Le dessin est le même ; le texte enregistré n'est pas touché.
const DAGGER = '\u0670';
const LOOSE_ALIF = '\u0672';
const afterLoose = (chars) => 'ادذرزوؤأإآءٱة'.includes(chars.findLast((c) => !isMark(c)) ?? ' ');

/**
 * Transforme le balisage en segments [{ text, rule }].
 * - Les signes (voyelles…) restent toujours avec leur lettre, sinon Safari les affiche mal.
 * - On ajoute les règles que les données ne distinguent pas : izhar, madd munfasil, mutamathilayn.
 */
export function parseTajwid(markup) {
  const chars = [];
  const rules = [];
  const stack = [];
  // Un signe d'arrêt se pose au-dessus du mot qui le précède : à l'écran, il s'y attache.
  const source = markup.trimEnd().replace(/ (?=[\u06D6-\u06DC])/g, '\u200c');

  for (const token of source.match(/<[^>]+>|[^<]+/g) || []) {
    if (token.startsWith('</')) stack.pop();
    else if (token.startsWith('<')) stack.push(token.match(/class="?([\w-]+)/)?.[1] ?? null);
    else for (const c of token) { chars.push(c === DAGGER && afterLoose(chars) ? LOOSE_ALIF : c); rules.push(stack.at(-1) ?? null); }
  }

  for (let i = 1; i < chars.length; i++) if (isMark(chars[i])) rules[i] = rules[i - 1];

  const marksEnd = (i) => { let j = i + 1; while (j < chars.length && isMark(chars[j])) j++; return j; };
  const nextLetter = (i) => {
    let j = marksEnd(i);
    // Une hamza peut être posée sur un simple trait d'allongement.
    while (j < chars.length && !isLetter(chars[j])) { if (chars[j] === HAMZA_ABOVE) return j; j++; }
    return j;
  };
  const paint = (from, to, rule) => { for (let k = from; k < to; k++) rules[k] = rule; };
  const isThroat = (j) => j < chars.length && (THROAT.includes(chars[j]) || chars[j] === HAMZA_ABOVE);

  for (let i = 0; i < chars.length; i++) {
    const c = chars[i];
    if (isMark(c)) continue;
    const end = marksEnd(i);
    const marks = chars.slice(i + 1, end);

    if (rules[i] === 'madda_obligatory' && (i === 0 || rules[i - 1] !== 'madda_obligatory')) {
      let stop = i;
      while (stop < chars.length && rules[stop] === 'madda_obligatory') stop++;
      let wordStart = i;
      while (wordStart > 0 && !/\s/.test(chars[wordStart - 1])) wordStart--;
      const before = chars.slice(wordStart, i).filter(isLetter).join('');
      const vocative = c === 'ـ' && /^[وفأ]?[يه]$/.test(before);
      if (vocative || /[\s\u200c]/.test(chars[stop] ?? '')) paint(i, stop, 'madda_munfasil');
      continue;
    }
    if (rules[i]) continue;

    if (c === 'ن' && marks.includes(SUKUN) && isThroat(nextLetter(i))) paint(i, end, 'izhar_halqi');
    else if (c === 'م' && marks.includes(SUKUN)) {
      const j = nextLetter(i);
      if (j < chars.length && !'مب'.includes(chars[j])) paint(i, end, 'izhar_shafawi');
    } else if (marks.some((m) => TANWIN.includes(m))) {
      let j = nextLetter(i);
      // L'alif (ou alif maqsoura) qui porte le tanwin fatha ne compte pas.
      if ('اى'.includes(chars[j]) && !/\s/.test(chars.slice(end, j).join(''))) j = nextLetter(j);
      if (isThroat(j)) paint(i, end, 'izhar_halqi');
    } else if (!marks.length && isLetter(c) && !'اىويٱ'.includes(c)) {
      const j = nextLetter(i);
      const doubled = chars[j] === c && chars.slice(j, marksEnd(j)).includes(SHADDA);
      if (doubled && (chars[end] === ' ' || 'كه'.includes(c))) paint(i, end, 'idgham_mutamathilayn');
    }
  }

  const segments = [];
  chars.forEach((c, i) => {
    const rule = RULE_BY_ID[rules[i]] ? rules[i] : null;
    const last = segments.at(-1);
    if (last && last.rule === rule) last.text += c;
    else segments.push({ text: c, rule });
  });
  return segments;
}
