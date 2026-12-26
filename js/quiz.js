// « Devine la suite » : un verset au hasard dans ce que l'on connaît. La logique, sans affichage.

import { settings } from './store.js';

// Versets écrits à l'identique ailleurs dans le Coran (276, comparés lettre à lettre) : plusieurs suites seraient justes,
// on ne les pose donc jamais en question. « sourate:versets ».
const TWINS = new Map('2:1,5,47,122,134,141,162 3:1,88,89 5:10,86 6:4,10,15 7:78,91,107,108,121,122,183 9:33,73 10:48 11:96,110 14:20 15:5,29,30,34,36,37,38,40,45,57,58 16:42,55 18:89,92 20:24 21:38,41 23:5,6,7,8,26,39,43 24:5 26:1,2,8,9,32,33,47,48,66,67,68,103,104,107,108,109,110,121,122,125,126,127,131,140,143,144,145,147,150,153,159,162,163,164,171,172,173,174,175,178,179,180,185,190,191,204 27:3,58,71 28:1,2,62,74 29:1,59 30:1,34 31:1,4,5 32:1 34:29 35:17 36:46,48 37:17,27,40,43,74,78,80,81,82,108,111,121,128,129,131,132,135,136,154,160,176 38:72,73,77,79,80,81,83,87 39:1,13 40:1,23 41:1,45 42:1 43:1,2,83 44:1,2,52 45:1,2 46:1,2 51:15,31,32 52:19,25,40,41 54:16,17,21,22,30,32,40 55:13,16,18,21,23,25,28,30,32,34,36,38,40,42,45,47,49,51,53,55,57,59,61,63,65,67,69,71,73,75,77 56:12,13,39,48,67,74,80,96 59:1 61:1,9 66:9 67:25 68:15,27,36,45,46,47 69:21,22,34,40,43,52 70:29,30,31,32,42 73:19 74:55 76:29 77:15,19,24,28,34,37,40,43,44,45,47,49 79:17,33 80:12,32 81:19,27 82:13 83:9,10,13,20,22,23,35 84:2,5 88:10 101:7 107:3 109:3,5'
  .split(' ').map((x) => { const [s, list] = x.split(':'); return [Number(s), new Set(list.split(',').map(Number))]; }));

/** Texte d'un verset sans le balisage tajwid ni son numéro. */
export const plain = (verse) => verse.text.replace(/<[^>]+>/g, '').replace(/ (?=[\u06D6-\u06DC])/g, '\u200c').trim();

/** Les lettres seules, pour reconnaître deux versets écrits pareil. */
export const letters = (text) => text.normalize('NFD').replace(/[^\p{L}]/gu, '').replace(/ـ/g, '').replace(/[ٱأإآ]/g, 'ا').replace(/ى/g, 'ي');

/** Ce que l'on connaît : [[sourate, premier verset, dernier verset], …]. L'ordre des deux bornes est libre. */
export function knownParts(all, { source, from, to } = settings.quiz) {
  if (source === 'known') return Object.keys(settings.known).map(Number).sort((a, b) => a - b).map((id) => [id, 1, all[id - 1].verses]);
  const [a, b] = from[0] < to[0] || (from[0] === to[0] && from[1] <= to[1]) ? [from, to] : [to, from];
  return all.slice(a[0] - 1, b[0]).map((s) => [s.id, s.id === a[0] ? a[1] : 1, s.id === b[0] ? b[1] : s.verses]);
}

/** Versets que l'on peut poser : leur suite est dans ce que l'on connaît, et leur texte n'existe qu'une fois. */
export const askable = (parts) => parts.flatMap(([surah, first, last]) =>
  Array.from({ length: Math.max(0, last - first) }, (_, i) => [surah, first + i]).filter(([s, a]) => !TWINS.get(s)?.has(a)));

export const pick = (list) => list[Math.floor(Math.random() * list.length)];
export function shuffle(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}

/** Quatre sourates au plus, dont la bonne : d'abord celles que l'on connaît, sinon les voisines. */
export function surahChoices(right, parts) {
  const others = shuffle(parts.map(([id]) => id).filter((id) => id !== right)).slice(0, 3);
  for (let gap = 1; others.length < 3; gap++) for (const id of [right - gap, right + gap]) if (id >= 1 && id <= 114 && others.length < 3 && !others.includes(id)) others.push(id);
  return shuffle([right, ...others]);
}

/** Deux fausses suites prises dans la même sourate, les plus proches en longueur, puis dans `more` (une autre sourate). */
export function wrongNext(verses, ayah, more = []) {
  const right = plain(verses[ayah]);
  const seen = new Set([letters(right), letters(plain(verses[ayah - 1]))]);
  const near = (list) => shuffle(list).sort((a, b) => Math.abs(a.text.length - verses[ayah].text.length) - Math.abs(b.text.length - verses[ayah].text.length));
  const out = [];
  const take = (list) => { for (const v of list) { const k = letters(plain(v)); if (out.length < 2 && !seen.has(k)) { seen.add(k); out.push(v); } } };
  take(shuffle(near(verses).slice(0, 10)));
  take(near(verses));
  take(near(more));
  return out;
}
