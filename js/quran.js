// Texte du Coran : récupération (API Quran.com), cache local et analyse du balisage tajwid.

import { fetchJSON } from './ui.js';
import { getItem, putItem, listKeys, keepStorage } from './store.js';
import { RULE_BY_ID } from './tajwid-rules.js';
import { phonetic } from './phonetic.js';
import { LANG } from './i18n.js';

const API = 'https://api.quran.com/api/v4/quran';
const TRANSLATIONS = { fr: 31, tr: 77, en: 20 }; // Muhammad Hamidullah, Diyanet İşleri, Saheeh International
const EXTRA = LANG === 'tr' || LANG === 'en'; // langue dont la traduction est rangée à part

let surahsPromise;
/** Liste des sourates ; `name` et `meaning` sont dans la langue de l'app. */
export const surahs = () => (surahsPromise ??= fetchJSON('data/surahs.json')
  .then((list) => list.map((s) => ({
    ...s, latin: s.name, ...{
      fr: { meaning: s.fr }, en: { meaning: s.en }, tr: { name: s.tr, meaning: s.name }, ar: { name: s.ar, meaning: s.name },
    }[LANG],
  })))
  .catch((e) => { surahsPromise = null; throw e; }));

const decoder = document.createElement('textarea');
const cleanTranslation = (s) => {
  decoder.innerHTML = s.replace(/<sup[^>]*>.*?<\/sup>/g, '').replace(/<[^>]+>/g, '');
  return decoder.value;
};

async function fetchTranslation(lang, filter) {
  const { translations } = await fetchJSON(`${API}/translations/${TRANSLATIONS[lang]}${filter}`, { timeout: filter ? 30000 : 90000 });
  return translations.map((x) => cleanTranslation(x.text));
}

async function fetchVerses(filter) {
  const [{ verses }, french] = await Promise.all([
    fetchJSON(`${API}/verses/uthmani_tajweed${filter}`, { timeout: filter ? 30000 : 90000 }),
    fetchTranslation('fr', filter),
  ]);
  if (!verses?.length || verses.length !== french.length) throw new Error('Réponse incomplète');
  return verses.map((v, i) => ({ key: v.verse_key, text: v.text_uthmani_tajweed, fr: french[i] }));
}

// Sur l'appareil : « 2 » = texte et français ; « tr/2 », « en/2 » = autre traduction.
async function cached(key, load) {
  // Sur iPhone, le stockage reste parfois muet : au bout de 3 s, on passe par le réseau.
  const saved = await Promise.race([
    getItem('quran', key).catch(() => null),
    new Promise((resolve) => { setTimeout(resolve, 3000, null); }),
  ]);
  if (saved) return saved;
  const fresh = await load();
  putItem('quran', key, fresh).catch(() => {});
  return fresh;
}

/** Versets d'une sourate, avec leur sens dans la langue de l'app. */
export async function getSurah(id) {
  const filter = `?chapter_number=${id}`;
  const [verses, other] = await Promise.all([
    cached(String(id), () => fetchVerses(filter)),
    EXTRA ? cached(`${LANG}/${id}`, () => fetchTranslation(LANG, filter)) : null,
  ]);
  return verses.map((v, i) => ({ key: v.key, text: v.text, meaning: LANG === 'ar' ? '' : other ? other[i] : v.fr }));
}

/** Un seul verset (« 2:5 ») : pris dans la sourate si elle est sur l'appareil, sinon demandé seul. */
export async function getVerse(key) {
  const [id, ayah] = key.split(':');
  const full = await Promise.race([
    Promise.all([getItem('quran', id), EXTRA ? getItem('quran', `${LANG}/${id}`) : null]).catch(() => []),
    new Promise((resolve) => { setTimeout(resolve, 3000, []); }),
  ]);
  const saved = full[0]?.[ayah - 1];
  if (saved && (!EXTRA || full[1])) return { key, text: saved.text, meaning: LANG === 'ar' ? '' : EXTRA ? full[1][ayah - 1] : saved.fr };
  const filter = `?verse_key=${key}`;
  const [{ verses }, meaning] = await Promise.all([
    fetchJSON(`${API}/verses/uthmani_tajweed${filter}`, { timeout: 15000 }),
    LANG === 'ar' ? [''] : fetchTranslation(LANG, filter),
  ]);
  return { key, text: verses[0].text_uthmani_tajweed, meaning: meaning[0] };
}

export async function savedSurahCount() {
  const keys = await listKeys('quran');
  const base = keys.filter((k) => /^\d+$/.test(k)).length;
  return EXTRA ? Math.min(base, keys.filter((k) => k.startsWith(`${LANG}/`)).length) : base;
}

/** Télécharge les 114 sourates d'un coup. */
export async function downloadQuran() {
  keepStorage();
  const [verses, other, list] = await Promise.all([
    fetchVerses(''), EXTRA ? fetchTranslation(LANG, '') : null, surahs(),
  ]);
  if (verses.length !== 6236 || (other && other.length !== 6236)) throw new Error('Réponse incomplète');
  let from = 0;
  for (const s of list) {
    await putItem('quran', String(s.id), verses.slice(from, from + s.verses));
    if (other) await putItem('quran', `${LANG}/${s.id}`, other.slice(from, from + s.verses));
    from += s.verses;
  }
}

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

/**
 * Transforme le balisage de l'API en segments [{ text, rule }].
 * - Les signes (voyelles…) restent toujours avec leur lettre, sinon Safari les affiche mal.
 * - On ajoute les règles que l'API ne distingue pas : izhar, madd munfasil, mutamathilayn.
 */
export function parseTajwid(markup) {
  const chars = [];
  const rules = [];
  const stack = [];
  const source = markup.replace(/<span[^>]*>.*?<\/span>/g, '').trimEnd();

  for (const token of source.match(/<[^>]+>|[^<]+/g) || []) {
    if (token.startsWith('</')) stack.pop();
    else if (token.startsWith('<')) stack.push(token.match(/class="?([\w-]+)/)?.[1] ?? null);
    else for (const c of token) { chars.push(c); rules.push(stack.at(-1) ?? null); }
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
