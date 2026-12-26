// Récitations gardées sur l'appareil : téléchargement sourate par sourate, lecture hors ligne. La logique, sans affichage.
// Chaque verset est un petit fichier (IndexedDB « audio », clé « r/récitateur/sssaaa ») : coupé, un téléchargement reprend où il en était.

import { settings, save, getItem, putItem, listKeys, removeItems, keepStorage } from './store.js';

/** Identifiant chez everyayah.com, nom, poids du Coran entier en Mo. */
export const RECITERS = [
  ['Alafasy_128kbps', 'Mishary Alafasy', 1708],
  ['Husary_128kbps', 'Mahmoud Khalil al-Husary', 2474],
  ['Husary_Muallim_128kbps', 'Al-Husary, version enseignement', 2754],
  ['Minshawy_Murattal_128kbps', 'Mohamed Siddiq al-Minshawi', 1668],
  ['Abdul_Basit_Murattal_192kbps', 'Abdul Basit Abdus-Samad', 2703],
  ['Abdurrahmaan_As-Sudais_192kbps', 'Abdurrahman as-Sudais', 1825],
  ['Saood_ash-Shuraym_128kbps', 'Saud ash-Shuraim', 1055],
  ['MaherAlMuaiqly128kbps', 'Maher al-Muaiqly', 1213],
  ['Ghamadi_40kbps', 'Saad al-Ghamidi', 447],
  ['Yasser_Ad-Dussary_128kbps', 'Yasser ad-Dussary', 1503],
  ['Ahmed_ibn_Ali_al-Ajamy_128kbps_ketaballah.net', 'Ahmed al-Ajmi', 1561],
];

// Lettres de chaque sourate : la durée, donc le poids, les suit à 10 % près.
const LETTERS = [143,26528,15105,16454,12318,12885,14625,5452,11211,7692,7923,7404,3594,3560,2907,7885,6742,6647,3990,5479,5167,5371,4528,5815,3924,5678,4874,6029,4381,3531,2188,1581,5812,3637,3260,3090,3936,3115,4926,5173,3406,3568,3662,1492,2112,2704,2446,2525,1544,1521,1557,1333,1451,1478,1681,1768,2572,2061,1983,1568,975,774,806,1099,1223,1113,1362,1297,1141,974,968,1133,863,1047,693,1099,842,796,789,568,436,333,761,457,472,258,300,383,590,349,252,319,166,102,164,290,115,409,160,173,161,123,74,137,97,79,114,43,99,81,83,48,73,81];
const ALL = LETTERS.reduce((a, b) => a + b, 0);

const pad = (n) => String(n).padStart(3, '0');
export const urlOf = (surah, ayah, reciter = settings.audio.reciter) => `https://everyayah.com/data/${reciter}/${pad(surah)}${pad(ayah)}.mp3`;
const keyOf = (reciter, surah, ayah) => `r/${reciter}/${pad(surah)}${ayah ? pad(ayah) : ''}`;
const nameOf = (reciter, surah) => `${reciter}/${surah}`;

/** Poids estimé d'une sourate, en octets. */
export const estimate = (surah, reciter = settings.audio.reciter) => (RECITERS.find(([id]) => id === reciter)[2] * 1e6 * LETTERS[surah - 1]) / ALL;

/** Poids réel si la sourate est entière sur l'appareil, sinon 0. */
export const savedBytes = (surah, reciter = settings.audio.reciter) => settings.recited[nameOf(reciter, surah)] || 0;
/** Place prise : { reciter: { bytes, count } }. */
export function usage() {
  const out = {};
  for (const [name, bytes] of Object.entries(settings.recited)) { const id = name.slice(0, name.lastIndexOf('/')); out[id] ??= { bytes: 0, count: 0 }; out[id].bytes += bytes; out[id].count++; }
  return out;
}

/** Fichier d'un verset gardé sur l'appareil, ou null. */
export async function savedAyah(surah, ayah, reciter = settings.audio.reciter) {
  if (!savedBytes(surah, reciter)) return null;
  const data = await getItem('audio', keyOf(reciter, surah, ayah)).catch(() => null);
  return data ? new Blob([data], { type: 'audio/mpeg' }) : null;
}

/* ---------- Téléchargements : une sourate à la fois, dans l'ordre demandé ---------- */

const queue = [];       // { name, reciter, surah (la fiche), done, ctrl }
let running = false;
const watchers = new Set();
export const onOffline = (fn) => { watchers.add(fn); return () => watchers.delete(fn); };
const notify = (name, error) => [...watchers].forEach((fn) => fn(name, error));

/** Avancement d'une sourate demandée : { done, total, waiting }, ou null. */
export function progressOf(surah, reciter = settings.audio.reciter) {
  const job = queue.find((x) => x.name === nameOf(reciter, surah));
  return job ? { done: job.done, total: job.surah.verses, waiting: job !== queue[0] } : null;
}
export const pending = () => queue.length;

async function fetchAyah(job, ayah) {
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(urlOf(job.surah.id, ayah, job.reciter), { signal: job.ctrl.signal });
      const data = res.ok ? await res.arrayBuffer() : null;
      const expected = Number(res.headers.get('content-length'));
      if (!data?.byteLength || (expected && expected !== data.byteLength)) throw new Error('Fichier incomplet');
      return data;
    } catch (e) {
      if (job.ctrl.signal.aborted || attempt === 2) throw e;
      await new Promise((done) => { setTimeout(done, 800 * (attempt + 1)); });
    }
  }
}

async function download(job) {
  const { reciter, surah } = job;
  const have = new Set(await listKeys('audio', keyOf(reciter, surah.id)));
  const todo = Array.from({ length: surah.verses }, (_, i) => i + 1).filter((a) => !have.has(keyOf(reciter, surah.id, a)));
  job.done = surah.verses - todo.length;
  notify(job.name);
  const worker = async () => {
    while (todo.length) {
      job.ctrl.signal.throwIfAborted();
      const ayah = todo.shift();
      await putItem('audio', keyOf(reciter, surah.id, ayah), await fetchAyah(job, ayah));
      job.done++;
      notify(job.name);
    }
  };
  try { await Promise.all(Array.from({ length: 4 }, worker)); } catch (e) { job.ctrl.abort(); throw e; }
  job.ctrl.signal.throwIfAborted();
  let bytes = 0;
  for (let a = 1; a <= surah.verses; a++) bytes += (await getItem('audio', keyOf(reciter, surah.id, a))).byteLength;
  save({ recited: { ...settings.recited, [job.name]: bytes } });
}

async function work() {
  if (running) return;
  running = true;
  while (queue.length) {
    const job = queue[0];
    let error = null;
    try { await download(job); } catch (e) { error = e; }
    if (queue[0] === job) queue.shift();
    // Plus de place ou plus de réseau : inutile d'essayer les suivantes.
    const stopped = error && !job.cancelled;
    const rest = stopped ? queue.splice(0) : [];
    notify(job.name, stopped ? (error.name === 'QuotaExceededError' ? 'full' : 'network') : null);
    rest.forEach((x) => notify(x.name));
  }
  running = false;
}

/** Demande des sourates ; celles déjà là ou déjà demandées sont passées. */
export function downloadSurahs(list, reciter = settings.audio.reciter) {
  keepStorage();
  for (const surah of list) {
    const name = nameOf(reciter, surah.id);
    if (savedBytes(surah.id, reciter) || queue.some((x) => x.name === name)) continue;
    queue.push({ name, reciter, surah, done: 0, ctrl: new AbortController() });
    notify(name);
  }
  work();
}

const drop = (job) => { job.cancelled = true; job.ctrl.abort(); const i = queue.indexOf(job); if (i >= 0) queue.splice(i, 1); notify(job.name); };
export function cancelSurah(surah, reciter = settings.audio.reciter) { const job = queue.find((x) => x.name === nameOf(reciter, surah)); if (job) drop(job); }
export const cancelAll = () => [...queue].reverse().forEach(drop);

/** Efface une sourate, ou toutes celles d'un récitateur. */
export async function removeSaved(reciter, surah) {
  if (surah) cancelSurah(surah, reciter); else queue.filter((x) => x.reciter === reciter).reverse().forEach(drop);
  const gone = (name) => (surah ? name === nameOf(reciter, surah) : name.startsWith(`${reciter}/`));
  save({ recited: Object.fromEntries(Object.entries(settings.recited).filter(([name]) => !gone(name))) });
  await removeItems('audio', surah ? keyOf(reciter, surah) : `r/${reciter}/`);
  notify(surah ? nameOf(reciter, surah) : reciter);
}
