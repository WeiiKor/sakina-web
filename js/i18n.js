// Langue de l'app. Les textes sont écrits en français dans le code ; h() (ui.js) passe chacun par t().

import { settings } from './store.js';
import { TR, TR_PATTERNS } from './tr.js';
import { EN_AR, TR_EN_AR, PATTERNS } from './strings.js';
import { TAJWID_TR, CATEGORIES_TR } from './tajwid-tr.js';
import { TAJWID_EN, CATEGORIES_EN } from './tajwid-en.js';

export const LANGUAGES = [['fr', 'Français (FR)'], ['tr', 'Türkçe (TR)'], ['en', 'English (EN)'], ['ar', 'العربية (AR)']];

export const LANG = settings.lang;
export const RTL = LANG === 'ar';
export const LOCALE = { fr: 'fr-FR', tr: 'tr-TR', en: 'en-GB', ar: 'ar-u-nu-latn' }[LANG];
export const OWN_NAME = { fr: 'Français', tr: 'Türkçe', en: 'English', ar: 'العربية' }[LANG];

const words = {
  fr: () => ({}),
  tr: () => ({ ...TR, ...Object.fromEntries(TR_EN_AR.map(([fr, tr]) => [fr, tr])) }),
  en: () => Object.fromEntries([...EN_AR, ...TR_EN_AR.map(([fr, , en]) => [fr, en])]),
  ar: () => Object.fromEntries([...EN_AR.map(([fr, , arabic]) => [fr, arabic]), ...TR_EN_AR.map(([fr, , , arabic]) => [fr, arabic])]),
}[LANG]();

const column = { tr: 1, en: 2, ar: 3 }[LANG];
const patterns = LANG === 'fr' ? [] : [...(LANG === 'tr' ? TR_PATTERNS : []), ...PATTERNS.filter((p) => p[column]).map((p) => [p[0], p[column]])];

export function t(text) {
  if (LANG === 'fr' || typeof text !== 'string' || !text) return text;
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
  const [cards, titles] = LANG === 'tr' ? [TAJWID_TR, CATEGORIES_TR] : [TAJWID_EN, CATEGORIES_EN];
  for (const c of categories) c.fr = titles[c.id];
  for (const r of rules) {
    const [name, sub, definition] = cards[r.id];
    Object.assign(r, { fr: name, sub, dfr: definition, letters: t(r.letters), beats: t(r.beats) });
  }
}
