// Horaires selon les réglages de l'utilisateur. Partagé par l'écran Prières et les alertes.

import { settings } from './store.js';
import { PRAYERS, prayerTimes, mosqueTimes, dateIn, addDays } from './prayer-times.js';

export const DAILY_PRAYERS = PRAYERS.filter((p) => !p.info);

export const today = () => dateIn(Date.now(), settings.place.tz);

export function timesFor(date) {
  const calc = prayerTimes(date, settings.place, settings);
  const mosque = mosqueTimes(settings.mosque, calc, date, settings.place.tz);
  return { calc, mosque };
}

export const mainTime = ({ calc, mosque }, id) => (settings.source === 'mosque' && mosque[id]) || calc[id];

/** Prières d'hier à demain, dans l'ordre. Hier compte aussi : l'été, l'Isha peut tomber après minuit. */
export function aroundNow() {
  if (!settings.place) return [];
  return [-1, 0, 1].flatMap((n) => {
    const times = timesFor(addDays(today(), n));
    return DAILY_PRAYERS.map((p) => ({ ...p, at: mainTime(times, p.id) })).filter((p) => p.at);
  }).sort((a, b) => a.at - b.at);
}

/** Dernier tiers de la nuit qui suit une date : du Maghrib au Fajr du lendemain, coupé en trois. */
export function lastThirdOf(date) {
  const from = mainTime(timesFor(date), 'maghrib');
  const to = mainTime(timesFor(addDays(date, 1)), 'fajr');
  return from && to > from ? { from: Math.round((to - (to - from) / 3) / 60e3) * 60e3, to } : null;
}

export const nextPrayer = () => aroundNow().find((p) => p.at > Date.now()) || null;

/** Les cinq prières des `days` prochains jours : [{ id, fr, day, at }]. */
export function comingPrayers(days, now = Date.now()) {
  return Array.from({ length: days }, (_, n) => addDays(today(), n)).flatMap((date) => {
    const times = timesFor(date);
    return DAILY_PRAYERS.map((p) => ({ id: p.id, fr: p.fr, day: `${date.y}-${date.m}-${date.d}`, at: mainTime(times, p.id) }));
  }).filter((p) => p.at > now);
}
