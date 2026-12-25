// Réglages (localStorage) et contenus téléchargés (IndexedDB).

const KEY = 'sakina.settings';

const FIRST_LANG = ['tr', 'en', 'ar'].find((l) => navigator.language?.startsWith(l)) || 'fr';
const FIRST_TAFSIR = { fr: 'fr-ibn-kathir', tr: 'turkish-mokhtasar', en: 'en-tafisr-ibn-kathir', ar: 'ar-tafsir-muyassar' };

const DEFAULTS = {
  lang: FIRST_LANG,           // 'fr' | 'tr' | 'en' | 'ar'
  place: null,            // { name, lat, lon, tz }
  theme: 'light',         // 'light' | 'dark' | 'auto'
  source: 'calc',         // 'calc' | 'mosque'
  method: 'mf',
  custom: { fajr: 15, isha: 15 },
  asr: 1,                 // 1 = majorité des écoles, 2 = hanafite
  highLat: 'angle',
  adjust: {},             // minutes ajoutées, par prière
  mosque: null,           // { name, lat, lon, times, jumua, updated }
  radius: 10,             // km, rubrique Mosquées
  navApp: 'apple',        // 'apple' | 'google' | 'waze'
  alerts: {},             // { [prière]: { on, sound, vibration, before } }
  mySounds: [],           // adhans importés : { id, name }
  reader: { colors: true, translation: true, phonetic: true, mask: false, size: 32, key: true },
  adhkarPhonetic: true,
  audio: { reciter: 'Alafasy_128kbps', speed: 1, repeat: 1 },
  favorites: {},          // { 'v/2:255' | 'd/27:1': { note, at } }
  khatm: null,            // { start, days, done, day }
  hifz: {},               // { 'sourate:verset': { step, due } }
  known: {},              // sourates connues : { [id]: { every, due, last } }
  reviseEvery: 7,
  reviseAt: '',           // heure du rappel de révision
  kahf: { evening: true, morning: true, delay: 30, read: '' },
  tracker: {},            // { 'AAAA-MM-JJ': ['fajr', ...] }
  qada: {},               // prières et jours de jeûne à rattraper
  makeup: [],             // jours de jeûne à rattraper : { id, year, day, done }
  fasted: {},             // { année hégirienne: [jours jeûnés] }
  zakat: {},
  tasbih: { phrase: 0, target: 33, count: 0, total: 0 },
  tajwidLang: FIRST_LANG === 'ar' ? 'ar' : 'fr',       // 'fr' | 'ar' | 'both'
  tafsir: FIRST_TAFSIR[FIRST_LANG],
  installed: {},          // { [slug]: { bytes, date } }
  lastRead: null,         // { surah, ayah } : suit la lecture toute seule
  bookmarks: [],          // signets posés à la main, du plus récent au plus ancien : { surah, ayah }
};

function load() {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) || '{}');
    const saved = { ...DEFAULTS, ...stored };
    // Réglages d'avant l'arrivée d'Ibn Kathir en français : il remplace l'ancien tafsir par défaut.
    if (!stored.theme && saved.tafsir === 'french-mokhtasar') saved.tafsir = DEFAULTS.tafsir;
    if (saved.source === 'both') saved.source = saved.mosque ? 'mosque' : 'calc'; // ancien choix « Les deux »
    // L'ancien compteur de jours devient une liste à cocher.
    if (saved.qada?.fast > 0) {
      saved.makeup = [...saved.makeup, ...Array.from({ length: saved.qada.fast }, (_, i) => ({ id: `old-${i}`, done: '' }))];
      saved.qada = { ...saved.qada, fast: 0 };
    }
    // La version 1.2 n'avait qu'un seul signet.
    if (saved.bookmark) saved.bookmarks = [saved.bookmark, ...saved.bookmarks];
    delete saved.bookmark;
    saved.reader = { ...DEFAULTS.reader, ...stored.reader };
    return saved;
  } catch {
    return { ...DEFAULTS };
  }
}

export const settings = load();

const savers = new Set();
/** Appelle fn après chaque enregistrement des réglages. */
export const onSave = (fn) => savers.add(fn);

export function save(patch) {
  Object.assign(settings, patch);
  localStorage.setItem(KEY, JSON.stringify(settings));
  savers.forEach((fn) => fn());
}

let opening;
function db() {
  opening ??= new Promise((resolve, reject) => {
    const req = indexedDB.open('sakina', 2);
    req.onupgradeneeded = () => {
      for (const name of ['quran', 'tafsir', 'audio']) {
        if (!req.result.objectStoreNames.contains(name)) req.result.createObjectStore(name);
      }
    };
    req.onsuccess = () => {
      // Laisse une version plus récente de l'app, ouverte ailleurs, mettre la base à jour.
      req.result.onversionchange = () => { req.result.close(); opening = null; };
      resolve(req.result);
    };
    req.onerror = () => { opening = null; reject(req.error); };
  });
  return opening;
}

async function run(store, mode, action) {
  const tx = (await db()).transaction(store, mode);
  const req = action(tx.objectStore(store));
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve(req.result);
    tx.onerror = tx.onabort = () => reject(tx.error);
  });
}

const prefix = (p) => IDBKeyRange.bound(p, p + '\uffff');

export const getItem = (store, key) => run(store, 'readonly', (s) => s.get(key));
export const putItem = (store, key, value) => run(store, 'readwrite', (s) => s.put(value, key));
export const listKeys = (store, p = '') => run(store, 'readonly', (s) => s.getAllKeys(prefix(p)));
export const removeItems = (store, p) => run(store, 'readwrite', (s) => s.delete(prefix(p)));

/** Demande au navigateur de ne pas purger les téléchargements. */
export const keepStorage = () => navigator.storage?.persist?.().catch(() => false);
