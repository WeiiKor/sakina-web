// Modules de tafsir : catalogue, téléchargement sourate par sourate, lecture hors ligne.

import { fetchJSON } from './ui.js';
import { settings, save, getItem, putItem, listKeys, removeItems, keepStorage } from './store.js';

// jsDelivr refuse parfois un fichier (dépôt trop gros pour lui) : on le prend alors sur GitHub.
const SOURCES = [
  'https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir',
  'https://raw.githubusercontent.com/spa5k/tafsir_api/main/tafsir',
];

// Traduction du projet Halaqa (GPL-3.0), figée sur une version précise que nous avons contrôlée.
const HALAQA = 'https://raw.githubusercontent.com/lunarok/ha-halaqa/721c4a359582be7ad8c0cd8874880fd0520fd21d/data/tafsir';

export const TAFSIRS = [
  {
    slug: 'fr-ibn-kathir', mo: 18.3, lang: 'fr', name: 'Ibn Kathir', by: 'Ismaïl ibn Kathir, traduction du projet Halaqa', level: 'Détaillé',
    halaqa: 'ibn_kathir/fr',
    notice: 'Traduction automatique depuis l’arabe, pas encore relue par un enseignant. En cas de doute, réfère-toi au texte arabe ou à une personne de science.',
  },
  { slug: 'french-mokhtasar', mo: 2.2, lang: 'fr', name: 'Al-Mukhtasar', by: 'Centre Tafsir des études coraniques', level: 'Court et accessible' },
  { slug: 'turkish-mokhtasar', mo: 2.2, lang: 'tr', name: 'el-Muhtasar', by: 'Tefsir Merkezi', level: 'Court et accessible' },
  { slug: 'turkish-tafsir-as-saadi-turkish', mo: 47, lang: 'tr', name: 'Tefsîru’s-Sa‘dî', by: 'Abdurrahman es-Sa‘dî', level: 'Intermédiaire' },
  { slug: 'ar-tafsir-al-mukhtasar', mo: 2.3, lang: 'ar', name: 'المختصر في التفسير', by: 'مركز تفسير للدراسات القرآنية', level: 'Court et accessible' },
  { slug: 'ar-tafsir-muyassar', mo: 3.2, lang: 'ar', name: 'التفسير الميسر', by: 'مجمع الملك فهد', level: 'Court et accessible' },
  { slug: 'ar-tafsir-al-jalalayn', mo: 3.1, lang: 'ar', name: 'تفسير الجلالين', by: 'المحلي والسيوطي', level: 'Bref, mot à mot' },
  { slug: 'ar-tafseer-al-saddi', mo: 6.3, lang: 'ar', name: 'تفسير السعدي', by: 'عبد الرحمن السعدي', level: 'Intermédiaire' },
  { slug: 'ar-tafsir-al-baghawi', mo: 39, lang: 'ar', name: 'تفسير البغوي', by: 'البغوي', level: 'Détaillé' },
  { slug: 'ar-tafsir-ibn-kathir', mo: 90, lang: 'ar', name: 'تفسير ابن كثير', by: 'ابن كثير', level: 'Détaillé' },
  { slug: 'ar-tafseer-al-qurtubi', mo: 78, lang: 'ar', name: 'تفسير القرطبي', by: 'القرطبي', level: 'Détaillé' },
  { slug: 'ar-tafsir-al-tabari', mo: 61, lang: 'ar', name: 'تفسير الطبري', by: 'الطبري', level: 'Très détaillé' },
  { slug: 'en-tafisr-ibn-kathir', mo: 45, lang: 'en', name: 'Ibn Kathir (abridged)', by: 'Hafiz Ibn Kathir', level: 'Détaillé' },
];

export const LANG_NAMES = { fr: 'Français', tr: 'Turc', ar: 'Arabe', en: 'Anglais' };
export const DEFAULT_TAFSIR = { fr: 'fr-ibn-kathir', tr: 'turkish-mokhtasar', en: 'en-tafisr-ibn-kathir', ar: 'ar-tafsir-muyassar' };
export const isInstalled = (slug) => Boolean(settings.installed[slug]);

const key = (slug, surah) => `${slug}/${surah}`;

async function fetchSurah(slug, surah, signal) {
  const { halaqa } = TAFSIRS.find((t) => t.slug === slug) || {};
  if (halaqa) {
    const { entries } = await fetchJSON(`${HALAQA}/${halaqa}/${String(surah).padStart(3, '0')}.json`, { signal, timeout: 90000 });
    return Object.fromEntries(entries.map((x) => [x.from, x.text.trim()]));
  }
  let rows;
  for (const source of SOURCES) {
    try {
      rows = await fetchJSON(`${source}/${slug}/${surah}.json`, { signal, timeout: 90000 });
      break;
    } catch (e) {
      if (signal?.aborted || source === SOURCES.at(-1)) throw e;
    }
  }
  if (!Array.isArray(rows)) throw new Error('Format inattendu');
  return Object.fromEntries(rows.filter((r) => r.text?.trim()).map((r) => [r.ayah, r.text.trim()]));
}

const sessionCache = new Map();

/** Commentaire d'un verset → { text, ayah } ; ayah diffère si l'auteur commente plusieurs versets ensemble. */
export async function getTafsir(slug, surah, ayah) {
  const k = key(slug, surah);
  let rows = await getItem('tafsir', k).catch(() => null) || sessionCache.get(k);
  if (!rows) {
    rows = await fetchSurah(slug, surah);
    sessionCache.set(k, rows);
  }
  for (let n = ayah; n > 0; n--) if (rows[n]) return { text: rows[n], ayah: n };
  return null;
}

/* ---------- Téléchargements ---------- */

export const downloads = new Map(); // slug → { done, ctrl }
const listeners = new Set();
export const onDownload = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
const notify = (slug) => listeners.forEach((fn) => fn(slug));

/** Télécharge les 114 sourates. Interrompu, il reprend là où il s'était arrêté. */
export async function installTafsir(slug) {
  if (downloads.has(slug)) return;
  const job = { done: 0, ctrl: new AbortController() };
  downloads.set(slug, job);
  notify(slug);
  keepStorage();
  try {
    const have = new Set(await listKeys('tafsir', `${slug}/`));
    job.done = have.size;
    const queue = Array.from({ length: 114 }, (_, i) => i + 1).filter((n) => !have.has(key(slug, n)));
    const worker = async () => {
      while (queue.length && !job.ctrl.signal.aborted) {
        const n = queue.shift();
        await putItem('tafsir', key(slug, n), await fetchSurah(slug, n, job.ctrl.signal));
        job.done++;
        notify(slug);
      }
    };
    try {
      await Promise.all(Array.from({ length: 5 }, worker));
    } catch (e) {
      job.ctrl.abort();
      throw e;
    }
    job.ctrl.signal.throwIfAborted();

    let bytes = 0;
    for (let n = 1; n <= 114; n++) {
      bytes += new Blob(Object.values(await getItem('tafsir', key(slug, n)))).size;
    }
    save({ installed: { ...settings.installed, [slug]: { bytes, date: Date.now() } } });
  } finally {
    downloads.delete(slug);
    notify(slug);
  }
}

export const cancelInstall = (slug) => downloads.get(slug)?.ctrl.abort();

export async function removeTafsir(slug) {
  await removeItems('tafsir', `${slug}/`);
  const { [slug]: _, ...installed } = settings.installed;
  save({ installed });
  notify(slug);
}
