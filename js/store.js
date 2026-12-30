// Réglages (localStorage) et contenus téléchargés (IndexedDB).

const KEY = 'sakina.settings';

/** Langues de l'app. Les quatre premières sont écrites dans le code, les autres dans data/lang/<code>.json. */
export const LANG_CODES = ['fr', 'tr', 'en', 'ar']; // les 17 autres attendent dans tools/langues (voir LISEZMOI.md)
/** Celle de l'appareil si l'app la connaît, sinon l'anglais. */
const FIRST_LANG = (() => {
  const own = navigator.language || 'fr';
  if (/^zh/i.test(own) && LANG_CODES.includes('zh-Hans')) return /hant|tw|hk|mo/i.test(own) ? 'zh-Hant' : 'zh-Hans';
  if (/^in\b/.test(own) && LANG_CODES.includes('id')) return 'id'; // ancien code de l'indonésien, encore envoyé par des Android
  const short = own.slice(0, 2).toLowerCase();
  return LANG_CODES.includes(short) ? short : 'en';
})();
const FIRST_TAFSIR = { fr: 'fr-ibn-kathir', tr: 'turkish-mokhtasar', en: 'en-tafisr-ibn-kathir', ar: 'ar-tafsir-muyassar' };

const DEFAULTS = {
  lang: FIRST_LANG,           // voir LANG_CODES
  place: null,            // { name, lat, lon, tz }
  theme: 'light',         // 'light' | 'dark' | 'auto'
  palette: 'beige',       // identifiant de js/palette.js, ou une couleur libre « lch:teinte:intensité »
  ownColor: '',           // dernière couleur libre, gardée quand on essaie une palette
  source: 'calc',         // 'calc' | 'mosque'
  method: 'mf',
  custom: { fajr: 15, isha: 15 },
  asr: 1,                 // 1 = majorité des écoles, 2 = hanafite
  highLat: 'angle',
  adjust: {},             // minutes ajoutées, par prière
  mosque: null,           // { name, lat, lon, times, jumua, updated }
  radius: 10,             // km, rubrique Mosquées
  navApp: 'apple',        // 'apple' | 'google' | 'waze'
  alerts: {},             // { [prière]: { on, sound, vibration, before, alarm } } ; alarm : l'iPhone sonne comme une alarme (iOS 26)
  mySounds: [],           // adhans importés : { id, name }
  reader: { colors: true, translation: true, phonetic: true, mask: false, size: 32, key: false },
  adhkarPhonetic: true,
  audio: { reciter: 'Alafasy_128kbps', speed: 1, repeat: 1 },
  favorites: {},          // { 'v/2:255' | 'd/27:1': { note, at } }
  khatm: null,            // { start, days, done, day }
  hifz: {},               // { 'sourate:verset': { step, due } }
  known: {},              // sourates connues : { [id]: { every, due, last } }
  reviseEvery: 7,
  quiz: { source: 'range', from: [78, 1], to: [114, 6], mode: 'choice' }, // « Devine la suite »
  reviseAt: '',           // heure du rappel de révision
  kahf: { evening: true, morning: true, delay: 30, read: '' },
  hadith: { read: '', on: false, at: '08:00' }, // hadith du jour : dernier jour lu, rappel, heure
  tracker: {},            // { 'AAAA-MM-JJ': ['fajr', ...] }
  qada: {},               // prières et jours de jeûne à rattraper
  makeup: [],             // jours de jeûne à rattraper : { id, year, day, done }
  fasted: {},             // { année hégirienne: [jours jeûnés] }
  zakat: {},
  said: {},               // invocations comptées : { [chapitre]: { at, n: { [rang]: fois } } }
  tasbih: { phrase: 0, target: 33, count: 0, total: 0 },
  tajwidLang: FIRST_LANG === 'ar' ? 'ar' : 'fr',       // 'fr' | 'ar' | 'both'
  tafsir: FIRST_TAFSIR[FIRST_LANG] || FIRST_TAFSIR.en,
  installed: {},          // { [slug]: { bytes, date } }
  recited: {},            // récitations gardées : { 'récitateur/sourate': octets }
  lastRead: null,         // { surah, ayah } : suit la lecture toute seule
  rail: false,            // iPad : menu de gauche réduit aux icônes
  listOff: false,         // iPad : liste des sourates repliée pendant la lecture
  bookmarks: [],          // signets posés à la main, du plus récent au plus ancien : { surah, ayah }
};

function load() {
  const raw = localStorage.getItem(KEY);
  try {
    const stored = JSON.parse(raw || '{}');
    const saved = { ...DEFAULTS, ...stored };
    // Réglages d'avant l'arrivée d'Ibn Kathir en français : il remplace l'ancien tafsir par défaut.
    if (!stored.theme && saved.tafsir === 'french-mokhtasar') saved.tafsir = DEFAULTS.tafsir;
    if (saved.source === 'both') saved.source = saved.mosque ? 'mosque' : 'calc'; // ancien choix « Les deux »
    // L'ancien compteur de jours devient une liste à cocher.
    if (saved.qada?.fast > 0) {
      saved.makeup = [...saved.makeup, ...Array.from({ length: saved.qada.fast }, (_, i) => ({ id: `old-${i}`, done: '' }))];
      saved.qada = { ...saved.qada, fast: 0 };
    }
    // « Sonner comme une alarme » valait pour toutes les prières : chacune a maintenant le sien.
    if (saved.alarm) saved.alerts = Object.fromEntries(Object.entries(saved.alerts).map(([id, a]) => [id, { alarm: true, ...a }]));
    delete saved.alarm;
    // La version 1.2 n'avait qu'un seul signet.
    if (saved.bookmark) saved.bookmarks = [saved.bookmark, ...saved.bookmarks];
    delete saved.bookmark;
    saved.reader = { ...DEFAULTS.reader, ...stored.reader };
    return saved;
  } catch {
    if (raw) localStorage.setItem(`${KEY}.illisible`, raw); // gardé de côté plutôt qu'écrasé
    return { ...DEFAULTS };
  }
}

export const settings = load();

const savers = new Set();
/** Appelle fn après chaque enregistrement des réglages. */
export const onSave = (fn) => savers.add(fn);

export function save(patch) {
  Object.assign(settings, patch);
  try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { document.dispatchEvent(new Event('save-failed')); }
  savers.forEach((fn) => fn());
}

// Deux fenêtres ouvertes en même temps : la plus ancienne reprend ce que l'autre vient d'enregistrer.
addEventListener('storage', (e) => {
  if (e.key === KEY && e.newValue) try { Object.assign(settings, JSON.parse(e.newValue)); } catch { /* valeur incomplète */ }
});

/** Copie complète des réglages et des suivis, à garder dans un fichier. */
export const exportData = () => JSON.stringify({ app: 'sakina', version: 1, date: new Date().toISOString(), settings });

/** Lit une copie. Lève une erreur si le fichier n'en est pas une. */
export function readCopy(text) {
  let copy;
  try { copy = JSON.parse(text); } catch { throw new Error('Ce fichier n’est pas une copie de Sakina.'); }
  if (copy?.app !== 'sakina' || typeof copy.settings !== 'object' || !copy.settings) throw new Error('Ce fichier n’est pas une copie de Sakina.');
  return copy;
}

/** Une copie abîmée ou trafiquée ne doit pas empêcher l'app de s'ouvrir. */
const isObject = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
function zoneExists(tz) { try { return Boolean(new Intl.DateTimeFormat('fr', { timeZone: tz })) && typeof tz === 'string'; } catch { return false; } }
const isSpot = (x) => isObject(x) && typeof x.name === 'string' && Math.abs(x.lat) <= 90 && Math.abs(x.lon) <= 180 && typeof x.lat === 'number' && typeof x.lon === 'number';
function fits(key, value) {
  const model = DEFAULTS[key];
  if (key === 'place') return value === null || (isSpot(value) && zoneExists(value.tz));
  if (key === 'mosque') return value === null || (isObject(value) && typeof value.name === 'string'); // saisie à la main, elle n'a pas de position
  if (key === 'lang') return LANG_CODES.includes(value);
  if (key === 'tracker') return isObject(value) && Object.values(value).every(Array.isArray);
  if (key === 'fasted') return isObject(value) && Object.values(value).every(Array.isArray);
  if (model === null) return value === null || isObject(value);
  if (Array.isArray(model)) return Array.isArray(value) && value.every(isObject);
  return isObject(model) ? isObject(value) : typeof value === typeof model;
}

/** Remplace tout par la copie. Seules les données connues sont reprises ; les téléchargements restent ceux de cet appareil. */
export function restoreCopy({ settings: from }) {
  const kept = Object.fromEntries(Object.keys(DEFAULTS).filter((k) => k in from && !['installed', 'mySounds', 'recited'].includes(k) && fits(k, from[k])).map((k) => [k, from[k]]));
  save(kept);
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
