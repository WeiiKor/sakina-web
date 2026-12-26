// Hadith du jour : lequel, déjà lu ou non, et à quelle heure prévenir. La logique, sans affichage.

import { settings, save } from './store.js';
import { dateIn } from './prayer-times.js';
import { hadithOf } from './hadiths.js';
import { COLLECTIONS } from './salat.js';
import { LANG, t } from './i18n.js';

export const HADITH_LINK = '#/prieres/hadith';
const COLUMN = { fr: 0, tr: 1, en: 2, ar: 3 }[LANG];

/** Midi UTC du jour en cours, dans le fuseau du lieu choisi : le hadith change avec les horaires. */
export const hadithDay = () => {
  const { y, m, d } = dateIn(Date.now(), settings.place?.tz || Intl.DateTimeFormat().resolvedOptions().timeZone);
  return Date.UTC(y, m - 1, d, 12);
};
const keyOf = (time) => new Date(time).toISOString().slice(0, 10);

export const setHadith = (patch) => save({ hadith: { ...settings.hadith, ...patch } });
export const isHadithRead = () => settings.hadith.read === keyOf(hadithDay());
export const markHadithRead = () => { if (!isHadithRead()) setHadith({ read: keyOf(hadithDay()) }); };

/** Titre et texte de la notification d'un jour « AAAA-MM-JJ », ou null si ce hadith est déjà lu. */
export function hadithMessage(key) {
  if (!settings.hadith.on || settings.hadith.read === key) return null;
  const [book, number, texts] = hadithOf(Date.parse(`${key}T12:00Z`));
  return { title: t('Hadith du jour'), body: `${texts[COLUMN]} ${COLLECTIONS[book][COLUMN]} ${number}` };
}

/* ---------- Favoris : « h/b:1 » → { note, at } ---------- */

export const hadithId = ([book, number]) => `h/${book}:${number}`;
