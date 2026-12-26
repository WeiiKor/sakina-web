// Hadith du jour : lequel, déjà lu ou non, et à quelle heure prévenir. La logique, sans affichage.

import { settings, save } from './store.js';
import { dateIn } from './prayer-times.js';
import { t } from './i18n.js';

export const HADITH_LINK = '#/prieres/hadith';

/** Midi UTC du jour en cours, dans le fuseau du lieu choisi : le hadith change avec les horaires. */
export const hadithDay = () => {
  const { y, m, d } = dateIn(Date.now(), settings.place?.tz || Intl.DateTimeFormat().resolvedOptions().timeZone);
  return Date.UTC(y, m - 1, d, 12);
};
const keyOf = (time) => new Date(time).toISOString().slice(0, 10);

export const setHadith = (patch) => save({ hadith: { ...settings.hadith, ...patch } });
export const isHadithRead = () => settings.hadith.read === keyOf(hadithDay());
export const markHadithRead = () => { if (!isHadithRead()) setHadith({ read: keyOf(hadithDay()) }); };

/** Notification d'un jour « AAAA-MM-JJ », sans le hadith lui-même : trop long. null s'il est déjà lu. */
export function hadithMessage(key) {
  if (!settings.hadith.on || settings.hadith.read === key) return null;
  return { title: t('Hadith du jour'), body: t('Touche pour le lire.') };
}

/* ---------- Favoris : « h/b:1 » → { note, at } ---------- */

export const hadithId = ([book, number]) => `h/${book}:${number}`;
