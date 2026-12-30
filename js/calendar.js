// Calendrier hégirien (Umm al-Qura), qibla et zakat : calculs purs.

import { EVENTS } from './events.js';
import { own } from './i18n.js';

const DAY = 864e5;
const hijriFormat = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { timeZone: 'UTC', year: 'numeric', month: 'numeric', day: 'numeric' });

/** ms (midi UTC du jour civil) → { y, m, d } hégirien. */
const known = new Map();
export function hijri(ms) {
  if (known.has(ms)) return known.get(ms);
  const p = Object.fromEntries(hijriFormat.formatToParts(ms).map((x) => [x.type, parseInt(x.value, 10)]));
  const day = { y: p.year, m: p.month, d: p.day };
  known.set(ms, day);
  return day;
}

// Écrits ici : le moteur web d'Android ne connaît pas ces noms et affiche « juillet » pour Rajab.
export const MONTH_NAMES = {
  fr: ['mouharram', 'safar', 'rabi‘ al-awwal', 'rabi‘ ath-thani', 'joumada al-oula', 'joumada ath-thania', 'rajab', 'cha‘ban', 'ramadan', 'chawwal', 'dhoul-qi‘da', 'dhoul-hijja'],
  tr: ['Muharrem', 'Safer', 'Rebîülevvel', 'Rebîülâhir', 'Cemâziyelevvel', 'Cemâziyelâhir', 'Receb', 'Şaban', 'Ramazan', 'Şevval', 'Zilkade', 'Zilhicce'],
  en: ['Muharram', 'Safar', 'Rabi‘ al-Awwal', 'Rabi‘ al-Thani', 'Jumada al-Ula', 'Jumada al-Akhirah', 'Rajab', 'Sha‘ban', 'Ramadan', 'Shawwal', 'Dhul-Qa‘dah', 'Dhul-Hijjah'],
  ar: ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'],
};
const MONTHS = MONTH_NAMES.fr.map((fr, i) => own({ fr, tr: MONTH_NAMES.tr[i], en: MONTH_NAMES.en[i], ar: MONTH_NAMES.ar[i] }));

/** « 16 rajab 1448 », avec ou sans le jour et l'année. ms : midi UTC du jour civil. */
export function hijriText(ms, { day = true, year = true } = {}) {
  const x = hijri(ms);
  return [day && x.d, MONTHS[x.m - 1], year && x.y].filter(Boolean).join(' ');
}

const inside = (e, { m, d }) => !e.weekly && (e.monthly || e.m === m) && d >= e.d && d < e.d + (e.days || 1);
const noFast = ({ m, d }) => (m === 10 && d === 1) || (m === 12 && d >= 10 && d <= 13);

/** Tout ce qui tombe ce jour-là. Les jeûnes disparaissent pendant les fêtes et, hors Ramadan, pendant le Ramadan. */
export function eventsOn(ms) {
  const x = hijri(ms);
  const weekday = new Date(ms).getUTCDay();
  return EVENTS.filter((e) => {
    if (!(e.weekly ? e.weekly.includes(weekday) : inside(e, x))) return false;
    return e.kind !== 'fast' || e.duty || (x.m !== 9 && !noFast(x));
  });
}

/** Une famille d'événements, du plus proche au plus lointain : [{ event, ms, end, now }] */
export function upcoming(ms, kind) {
  const out = [];
  for (const event of EVENTS) {
    if (event.kind !== kind || event.weekly) continue;
    for (let t = ms; t < ms + 400 * DAY; t += DAY) {
      if (!eventsOn(t).includes(event)) continue;
      let start = t;
      while (t === ms && eventsOn(start - DAY).includes(event)) start -= DAY;
      let end = t;
      while (eventsOn(end + DAY).includes(event)) end += DAY;
      out.push({ event, ms: start, end, now: t === ms });
      break;
    }
  }
  return out.sort((a, b) => Number(b.now) - Number(a.now) || a.ms - b.ms);
}

/** Mois hégirien décalé de `offset` par rapport à celui de `ms` : [{ ms, h }, …] */
export function hijriMonth(ms, offset = 0) {
  let first = ms - (hijri(ms).d - 1) * DAY;
  for (let i = 0; i < Math.abs(offset); i++) {
    if (offset > 0) { const next = first + 29 * DAY; first = hijri(next).d === 1 ? next : next + DAY; } else first -= hijri(first - DAY).d * DAY;
  }
  const days = [];
  const { m } = hijri(first);
  for (let t = first; hijri(t).m === m; t += DAY) days.push({ ms: t, h: hijri(t) });
  return days;
}

/** Ramadan en cours, sinon le prochain ; `years` décale d'autant d'années (-1 : le précédent). */
export function ramadan(ms, years = 0) {
  for (let offset = 0; offset < 13; offset++) {
    const days = hijriMonth(ms, offset);
    if (days[0].h.m === 9) return years ? hijriMonth(days[0].ms, years * 12) : days;
  }
  return [];
}

/* ---------- Qibla ---------- */

const RAD = Math.PI / 180;
export const KAABA = { lat: 21.422487, lon: 39.826206 };

/** Direction de la Ka‘ba, en degrés depuis le nord géographique, par le plus court chemin. */
export function qibla({ lat, lon }) {
  const d = (KAABA.lon - lon) * RAD;
  const y = Math.sin(d);
  const x = Math.cos(lat * RAD) * Math.tan(KAABA.lat * RAD) - Math.sin(lat * RAD) * Math.cos(d);
  return (Math.atan2(y, x) / RAD + 360) % 360;
}

/** Points du grand cercle entre un lieu et la Ka‘ba, pour le tracer sur la carte. */
export function pathToKaaba(from, steps = 96) {
  const vec = ({ lat, lon }) => [Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD)];
  const a = vec(from);
  const b = vec(KAABA);
  const w = Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  if (w < 1e-6) return [];
  return Array.from({ length: steps + 1 }, (_, i) => {
    const f = i / steps;
    const [p, q] = [Math.sin((1 - f) * w) / Math.sin(w), Math.sin(f * w) / Math.sin(w)];
    const v = a.map((n, k) => p * n + q * b[k]);
    return [Math.atan2(v[1], v[0]) / RAD, Math.atan2(v[2], Math.hypot(v[0], v[1])) / RAD];
  });
}

/* ---------- Zakat ---------- */

export const NISAB = { gold: 85, silver: 595 }; // grammes

/** Même jour hégirien, un an après ; un 30 qui n'existe pas cette année-là devient le 29. */
export function hijriYearLater(ms) {
  const from = hijri(ms);
  let last = ms + 354 * DAY;
  for (let t = ms + 345 * DAY; t <= ms + 360 * DAY; t += DAY) {
    const x = hijri(t);
    if (x.y !== from.y + 1 || x.m !== from.m) continue;
    last = t;
    if (x.d === from.d) break;
  }
  return last;
}

/** Zakat sur l'épargne : 2,5 % si le net atteint le nisab. Les prix sont ceux du métal pur ; karat ramène l’or possédé à son poids d’or pur. */
export function zakat(v) {
  const n = (k) => Math.max(0, Number(v[k]) || 0);
  const total = n('cash') + n('gold') * ((Number(v.karat) || 24) / 24) * n('goldPrice') + n('silver') * n('silverPrice') + n('stock') + n('owed');
  const net = Math.max(0, total - n('debts'));
  const nisab = v.basis === 'silver' ? NISAB.silver * n('silverPrice') : NISAB.gold * n('goldPrice');
  return { net, nisab, due: nisab > 0 && net >= nisab ? net * 0.025 : 0 };
}
