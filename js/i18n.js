// Langue de l'app. Les textes sont écrits en français dans le code ; h() (ui.js) passe chacun par t().

import { settings, LANG_CODES } from './store.js';
import { TR, TR_PATTERNS } from './tr.js';
import { EN_AR, TR_EN_AR, PATTERNS } from './strings.js';
import { TAJWID_TR, CATEGORIES_TR } from './tajwid-tr.js';
import { TAJWID_EN, CATEGORIES_EN } from './tajwid-en.js';

const NAMES = {
  fr: 'Français', tr: 'Türkçe', en: 'English', ar: 'العربية', de: 'Deutsch', es: 'Español', id: 'Bahasa Indonesia', it: 'Italiano', nl: 'Nederlands', pl: 'Polski',
  pt: 'Português', vi: 'Tiếng Việt', ru: 'Русский', ur: 'اردو', fa: 'فارسی', bn: 'বাংলা', th: 'ไทย', ko: '한국어', ja: '日本語', 'zh-Hans': '简体中文', 'zh-Hant': '繁體中文',
};
export const LANGUAGES = LANG_CODES.map((id) => [id, NAMES[id]]);

export const LANG = settings.lang;
export const RTL = ['ar', 'ur', 'fa'].includes(LANG);
export const LOCALE = { fr: 'fr-FR', tr: 'tr-TR', en: 'en-GB', ar: 'ar-u-nu-latn', pt: 'pt-BR', ur: 'ur-u-nu-latn', fa: 'fa-u-ca-gregory-nu-latn', bn: 'bn-u-nu-latn', th: 'th-u-ca-gregory-nu-latn' }[LANG] || LANG;
export const OWN_NAME = NAMES[LANG];

const COLUMN = { fr: 0, tr: 1, en: 2, ar: 3 }[LANG];
/** Textes d'une langue ajoutée : { w: { clé: texte }, p: phrases à trous }. Sans eux (hors ligne au premier essai), l'anglais. */
const pack = COLUMN === undefined ? await fetch(`data/lang/${LANG}.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null) || { w: {}, p: [] } : null;

/** Clé d'un texte français (FNV-1a) : la même que dans tools/langues/fabriquer.pl. */
function keyOf(text) {
  let n = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) n = Math.imul(n ^ text.charCodeAt(i), 0x01000193) >>> 0;
  return n.toString(36);
}
const say = (fr) => pack.w[keyOf(fr)];
/** Contenus écrits en quatre langues : [français, turc, anglais, arabe]. */
export const L = (texts) => texts && (pack ? say(texts[0]) ?? texts[2] : texts[COLUMN]);
/** Contenus rangés par langue : { fr, tr, en, ar }. */
export const own = (x) => (pack ? say(x.fr) ?? x.en : x[LANG]);

const words = {
  fr: () => ({}),
  tr: () => ({ ...TR, ...Object.fromEntries(TR_EN_AR.map(([fr, tr]) => [fr, tr])) }),
  en: () => Object.fromEntries([...EN_AR, ...TR_EN_AR.map(([fr, , en]) => [fr, en])]),
  ar: () => Object.fromEntries([...EN_AR.map(([fr, , arabic]) => [fr, arabic]), ...TR_EN_AR.map(([fr, , , arabic]) => [fr, arabic])]),
}[pack ? 'en' : LANG]();

const patterns = LANG === 'fr' ? [] : pack ? PATTERNS.map((p, i) => [p[0], pack.p[i] || p[2]]) : [...(LANG === 'tr' ? TR_PATTERNS : []), ...PATTERNS.filter((p) => p[COLUMN]).map((p) => [p[0], p[COLUMN]])];

export function t(text) {
  if (LANG === 'fr' || typeof text !== 'string' || !text) return text;
  const added = pack && say(text);
  if (added) return added;
  if (Object.hasOwn(words, text)) return words[text];
  if (text.length > 220) return text;
  for (const [pattern, replacement] of patterns) if (pattern.test(text)) return text.replace(pattern, replacement);
  return text;
}

/** Remplace dans les données (prières, méthodes, règles de tajwid…) les noms français par ceux de la langue. */
export function localizeContent({ prayers, methods, rules, categories }) {
  if (LANG === 'fr') return;
  for (const p of prayers) p.fr = t(p.fr);
  for (const id in methods) methods[id].name = t(methods[id].name);
  if (LANG === 'ar') {
    for (const c of categories) c.fr = c.ar;
    for (const r of rules) Object.assign(r, { fr: r.ar, sub: undefined, dfr: r.dar });
    return;
  }
  if (pack) {
    for (const c of categories) c.fr = say(c.fr) ?? CATEGORIES_EN[c.id];
    for (const r of rules) {
      const [name, sub, definition] = TAJWID_EN[r.id];
      Object.assign(r, { fr: say(r.fr) ?? name, sub: r.sub && (say(r.sub) ?? sub), dfr: say(r.dfr) ?? definition, letters: t(r.letters), beats: t(r.beats) });
    }
    return;
  }
  const [cards, titles] = LANG === 'tr' ? [TAJWID_TR, CATEGORIES_TR] : [TAJWID_EN, CATEGORIES_EN];
  for (const c of categories) c.fr = titles[c.id];
  for (const r of rules) {
    const [name, sub, definition] = cards[r.id];
    Object.assign(r, { fr: name, sub, dfr: definition, letters: t(r.letters), beats: t(r.beats) });
  }
}
