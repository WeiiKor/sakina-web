// Favoris, objectif de lecture et mémorisation : la logique, sans affichage.

import { settings, save } from './store.js';
import { fetchJSON } from './ui.js';

export const dayKey = (ms = Date.now()) => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const dayNumber = (key) => { const [y, m, d] = key.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
export const daysBetween = (a, b) => dayNumber(b) - dayNumber(a);

/* ---------- Prières cochées : tracker['AAAA-MM-JJ'] = ['fajr', …] ---------- */

export const isTicked = (key, id) => (settings.tracker[key] || []).includes(id);
export function toggleTick(key, id) {
  const list = settings.tracker[key] || [];
  save({ tracker: { ...settings.tracker, [key]: isTicked(key, id) ? list.filter((x) => x !== id) : [...list, id] } });
}

/* ---------- Favoris : « v/2:255 » ou « d/27:1 » → { note, at } ---------- */

export const favorite = (id) => settings.favorites[id];
export function setFavorite(id, value) {
  const { [id]: _, ...rest } = settings.favorites;
  save({ favorites: value ? { ...rest, [id]: value } : rest });
}

/* ---------- Objectif de lecture, en pages du mushaf de Médine ---------- */

export const PAGES = 604;
let pagesPromise;
export const pages = () => (pagesPromise ??= fetchJSON('data/pages.json').catch((e) => { pagesPromise = null; throw e; }));

const before = (a, b) => a[0] < b[0] || (a[0] === b[0] && a[1] <= b[1]);

/** Page (1 à 604) où se trouve un verset. */
export function pageOf(starts, position) {
  let low = 0;
  let high = starts.length - 1;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (before(starts[mid], position)) low = mid; else high = mid - 1;
  }
  return low + 1;
}

/** at : dernier verset lu, [sourate, verset], ou null si rien n'est encore lu. */
export const startKhatm = (days, fromPage = 1) => save({ khatm: { start: dayKey(), days, done: fromPage - 1, at: undefined, day: null } });
export const stopKhatm = () => save({ khatm: null });

/** Plan du jour : { from, to, done, left } en pages. Le reste est redistribué chaque jour. */
export function khatmToday() {
  const k = settings.khatm;
  if (!k) return null;
  const key = dayKey();
  if (k.day?.key !== key) {
    const left = Math.max(1, k.days - daysBetween(k.start, key));
    const to = Math.min(PAGES, k.done + Math.ceil((PAGES - k.done) / left));
    save({ khatm: { ...k, day: { key, from: k.done + 1, to } } });
  }
  const { day, done } = settings.khatm;
  return { ...day, done, left: Math.max(0, k.days - daysBetween(k.start, key)) };
}


const verseBefore = ([s, a], all) => (a > 1 ? [s, a - 1] : s > 1 ? [s - 1, all[s - 2].verses] : null);
export const verseAfter = ([s, a], all) => (a < all[s - 1].verses ? [s, a + 1] : s < 114 ? [s + 1, 1] : null);
/** Dernier verset d'une page. */
export const endOfPage = (page, starts, all) => (page >= PAGES ? [114, all[113].verses] : verseBefore(starts[page], all));

/** Dernier verset lu. Un objectif d'avant la version au verset n'a qu'une page : on prend la fin de cette page. */
export function stoppedAt(starts, all) {
  const k = settings.khatm;
  if (!k) return null;
  if (k.at !== undefined) return k.at;
  return k.done > 0 ? endOfPage(k.done, starts, all) : null;
}

/** Note le verset où l'on s'est arrêté ; les pages terminées s'en déduisent. */
export function stopAt(verse, starts, all) {
  khatmToday(); // fige l'objectif du jour avant de compter cette lecture
  const page = pageOf(starts, verse);
  const last = endOfPage(page, starts, all);
  const done = verse[0] === last[0] && verse[1] === last[1] ? page : page - 1;
  save({ khatm: { ...settings.khatm, at: verse, done } });
  return page;
}

/** Nombre de versets de a (exclu) à b (compris). */
export function versesBetween(a, b, all) {
  const rank = ([s, v]) => all.slice(0, s - 1).reduce((n, x) => n + x.verses, 0) + v;
  return rank(b) - (a ? rank(a) : 0);
}

/* ---------- Mémorisation : révisions de plus en plus espacées ---------- */

const STEPS = [1, 3, 7, 14, 30, 90]; // jours avant la prochaine révision

const later = (days) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + days); return dayKey(d.getTime()); };

export function addToHifz(surah, from, to) {
  const hifz = { ...settings.hifz };
  for (let a = from; a <= to; a++) hifz[`${surah}:${a}`] ??= { step: 0, due: dayKey() };
  save({ hifz });
}

export function removeFromHifz(surah) {
  save({ hifz: Object.fromEntries(Object.entries(settings.hifz).filter(([k]) => Number(k.split(':')[0]) !== surah)) });
}

const inOrder = (a, b) => { const [s1, a1] = a.split(':').map(Number); const [s2, a2] = b.split(':').map(Number); return s1 - s2 || a1 - a2; };
export const dueToday = () => Object.keys(settings.hifz).filter((k) => settings.hifz[k].due <= dayKey()).sort(inOrder);

/** Su : on espace davantage. Oublié : on reprend demain, au début. */
export function review(key, known) {
  const { step } = settings.hifz[key];
  const next = known
    ? { step: Math.min(step + 1, STEPS.length), due: later(STEPS[Math.min(step, STEPS.length - 1)]) }
    : { step: 0, due: later(1) };
  save({ hifz: { ...settings.hifz, [key]: next } });
}

/** Par sourate : versets suivis et versets bien acquis (4 révisions réussies ou plus). */
export function hifzSummary() {
  const out = new Map();
  for (const [key, { step }] of Object.entries(settings.hifz)) {
    const surah = Number(key.split(':')[0]);
    const row = out.get(surah) || { surah, total: 0, solid: 0 };
    row.total++;
    if (step >= 4) row.solid++;
    out.set(surah, row);
  }
  return [...out.values()].sort((a, b) => a.surah - b.surah);
}
