// Révision des sourates connues : rythme choisi, dates réparties pour équilibrer les journées.

import { settings, save } from './store.js';
import { dayKey, daysBetween } from './progress.js';

export const RHYTHMS = [
  [1, '1 jour'], [3, '3 jours'], [5, '5 jours'], [7, '1 semaine'], [14, '2 semaines'], [21, '3 semaines'], [30, '1 mois'], [60, '2 mois'], [90, '3 mois'],
];

const inDays = (n) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return dayKey(d.getTime()); };

/** Place chaque sourate le jour le moins chargé (en versets) des `span` prochains jours. */
function spread(known, ids, surahs, spanOf) {
  const load = {};
  const verses = (id) => surahs[id - 1].verses;
  for (const [id, k] of Object.entries(known)) if (!ids.includes(Number(id))) load[k.due] = (load[k.due] || 0) + verses(id);
  for (const id of [...ids].sort((a, b) => verses(b) - verses(a))) {
    let best = inDays(0);
    for (let n = 1; n < spanOf(id); n++) { const day = inDays(n); if ((load[day] || 0) < (load[best] || 0)) best = day; }
    known[id] = { ...known[id], due: best };
    load[best] = (load[best] || 0) + verses(id);
  }
  return known;
}

/** Remplace la liste des sourates connues ; celles déjà suivies gardent leur date. */
export function setKnown(ids, surahs) {
  const known = {};
  const added = [];
  for (const id of ids) {
    if (settings.known[id]) known[id] = settings.known[id];
    else { known[id] = { every: settings.reviseEvery }; added.push(id); }
  }
  save({ known: spread(known, added, surahs, (id) => known[id].every) });
}

export function setRhythm(ids, every, surahs) {
  const known = { ...settings.known };
  for (const id of ids) known[id] = { ...known[id], every };
  save({ known: spread(known, ids, surahs, () => every) });
}

/** Révisée : prochaine date selon le rythme. À revoir : demain. */
export function revised(id, again = false) {
  const k = settings.known[id];
  save({ known: { ...settings.known, [id]: { ...k, last: again ? k.last : dayKey(), due: inDays(again ? 1 : k.every) } } });
}

export const lateBy = (id) => daysBetween(settings.known[id].due, dayKey());

/** Sourates à réviser aujourd'hui, les plus en retard d'abord. */
export const dueSurahs = () => Object.keys(settings.known).map(Number)
  .filter((id) => lateBy(id) >= 0).sort((a, b) => lateBy(b) - lateBy(a) || a - b);

/** Étale les révisions en attente sur la semaine. */
export const catchUp = (surahs) => save({ known: spread({ ...settings.known }, dueSurahs(), surahs, () => 7) });

const stamp = (ms) => new Date(ms).toISOString().replace(/[-:]|\.\d+/g, '');
const escape = (s) => s.replace(/([,;\\])/g, '\\$1');

/** Fichier pour l'app Calendrier, qui sonne même app fermée. events : [{ id, at, daily, title }] ; daily = « HH:MM » chaque jour ; title remplace le titre commun. */
export function calendarFile(events, title, text, link) {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Sakina//Rappels//FR'];
  for (const { id, at, daily, title: own = title, minutes = 15 } of events) {
    lines.push('BEGIN:VEVENT', `UID:${id}@sakina.app`, `DTSTAMP:${stamp(Date.now())}`,
      daily ? `DTSTART:${dayKey().replace(/-/g, '')}T${daily.replace(':', '')}00` : `DTSTART:${stamp(at)}`, `DURATION:PT${minutes}M`, 'TRANSP:TRANSPARENT',
      ...(daily ? ['RRULE:FREQ=DAILY'] : []), `SUMMARY:${escape(own)}`, `DESCRIPTION:${escape(text)}`, ...(link ? [`URL:${link}`] : []),
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${escape(own)}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return new File([`${lines.join('\r\n')}\r\n`], 'sakina.ics', { type: 'text/calendar' });
}

/** Propose le fichier : feuille de partage sur iPhone, téléchargement ailleurs. */
export async function shareFile(file) {
  // Safari ouvre lui-même un fichier calendrier et propose de tout ajouter ; la feuille de partage, elle, ne le propose plus.
  const safari = file.type === 'text/calendar' && !window.Capacitor?.isNativePlatform?.() && /iPhone|iPad|Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1;
  if (!safari && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); } catch { /* partage annulé */ }
    return;
  }
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}
export const shareCalendar = shareFile;
