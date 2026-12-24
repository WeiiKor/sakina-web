// Calcul astronomique des horaires de prière. Aucun réseau, aucun affichage : que des fonctions pures.
// Toutes les heures rendues sont des timestamps (ms) ; null = le soleil n'atteint pas l'angle demandé.

export const PRAYERS = [
  { id: 'fajr', fr: 'Fajr', ar: 'الفجر' },
  { id: 'sunrise', fr: 'Lever du soleil', ar: 'الشروق', info: true },
  { id: 'dhuhr', fr: 'Dhuhr', ar: 'الظهر' },
  { id: 'asr', fr: 'Asr', ar: 'العصر' },
  { id: 'maghrib', fr: 'Maghrib', ar: 'المغرب' },
  { id: 'isha', fr: 'Isha', ar: 'العشاء' },
];

// fajr / isha : angle du soleil sous l'horizon. ishaMin : minutes fixes après le Maghrib.
export const METHODS = {
  mf: { name: 'Musulmans de France (ex-UOIF)', fajr: 12, isha: 12 },
  mwl: { name: 'Ligue islamique mondiale', fajr: 18, isha: 17 },
  isna: { name: 'ISNA (Amérique du Nord)', fajr: 15, isha: 15 },
  egypt: { name: 'Autorité égyptienne', fajr: 19.5, isha: 17.5 },
  makkah: { name: 'Umm al-Qura (La Mecque)', fajr: 18.5, ishaMin: 90 },
  karachi: { name: 'Université de Karachi', fajr: 18, isha: 18 },
  algeria: { name: 'Algérie', fajr: 18, isha: 17 },
  morocco: { name: 'Maroc', fajr: 19, isha: 17 },
  tunisia: { name: 'Tunisie', fajr: 18, isha: 18 },
  custom: { name: 'Mes propres angles' },
};

const RAD = Math.PI / 180;
const sin = (d) => Math.sin(d * RAD);
const cos = (d) => Math.cos(d * RAD);
const tan = (d) => Math.tan(d * RAD);
const mod = (a, n) => ((a % n) + n) % n;
const HOUR = 3600e3;

/** Déclinaison (degrés) et équation du temps (heures) à un instant donné. */
function sun(ms) {
  const d = ms / 864e5 + 2440587.5 - 2451545;
  const g = 357.529 + 0.98560028 * d;
  const q = 280.459 + 0.98564736 * d;
  const l = q + 1.915 * sin(g) + 0.02 * sin(2 * g);
  const e = 23.439 - 0.00000036 * d;
  const ra = Math.atan2(cos(e) * sin(l), cos(l)) / RAD / 15;
  return {
    decl: Math.asin(sin(e) * sin(l)) / RAD,
    eqt: mod(q / 15 - ra + 12, 24) - 12,
  };
}

/** Hauteur du soleil au-dessus de l'horizon, en degrés. */
export function sunAltitude(ms, lat, lon) {
  const { decl, eqt } = sun(ms);
  const hourAngle = 15 * (mod(ms / HOUR, 24) + lon / 15 + eqt - 12);
  return Math.asin(sin(lat) * sin(decl) + cos(lat) * cos(decl) * cos(hourAngle)) / RAD;
}

const isRamadan = (ms) =>
  new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { month: 'numeric', timeZone: 'UTC' }).format(ms) === '9';

/** date = { y, m, d } dans le fuseau du lieu. */
export function prayerTimes(date, { lat, lon }, opts) {
  const method = opts.method === 'custom' ? opts.custom : METHODS[opts.method] || METHODS.mf;
  const day = Date.UTC(date.y, date.m - 1, date.d);

  const noon = (guess) => day + (12 - lon / 15 - sun(guess).eqt) * HOUR;

  // Instant où le soleil est à `alt` degrés, avant (-1) ou après (+1) midi ; affiné par itération.
  const at = (alt, side) => {
    let t = noon(day + 12 * HOUR) + side * 6 * HOUR;
    for (let i = 0; i < 4; i++) {
      const { decl } = sun(t);
      const altitude = typeof alt === 'function' ? alt(decl) : alt;
      const c = (sin(altitude) - sin(lat) * sin(decl)) / (cos(lat) * cos(decl));
      if (Math.abs(c) > 1) return null;
      t = noon(t) + side * (Math.acos(c) / RAD / 15) * HOUR;
    }
    return t;
  };

  const sunrise = at(-0.833, -1);
  const sunset = at(-0.833, 1);
  const shadow = (decl) => Math.atan(1 / (opts.asr + tan(Math.abs(lat - decl)))) / RAD;

  const times = {
    fajr: at(-method.fajr, -1),
    sunrise,
    dhuhr: noon(day + 12 * HOUR),
    asr: at(shadow, 1),
    maghrib: sunset,
    isha: method.ishaMin
      ? sunset && sunset + (isRamadan(day) ? 120 : method.ishaMin) * 60e3
      : at(-method.isha, 1),
  };

  // Hautes latitudes : l'été, l'aurore et le crépuscule peuvent se rejoindre. On borne alors par une part de la nuit.
  if (sunrise && sunset && opts.highLat !== 'none') {
    const night = 24 * HOUR - (sunset - sunrise);
    const portion = (angle) => night * ({ middle: 1 / 2, seventh: 1 / 7 }[opts.highLat] ?? angle / 60);
    const fajrMin = sunrise - portion(method.fajr);
    if (!times.fajr || times.fajr < fajrMin) times.fajr = fajrMin;
    if (!method.ishaMin) {
      const ishaMax = sunset + portion(method.isha);
      if (!times.isha || times.isha > ishaMax) times.isha = ishaMax;
    }
  }

  for (const id in times) {
    if (times[id]) times[id] = Math.round(times[id] / 60e3) * 60e3 + (opts.adjust?.[id] || 0) * 60e3;
  }
  return times;
}

/* ---------- Dates dans le fuseau du lieu ---------- */

function parts(ms, tz) {
  const f = new Intl.DateTimeFormat('en-GB', {
    timeZone: tz, hourCycle: 'h23',
    year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric',
  });
  return Object.fromEntries(f.formatToParts(ms).map((p) => [p.type, Number(p.value)]));
}

export function dateIn(ms, tz) {
  const p = parts(ms, tz);
  return { y: p.year, m: p.month, d: p.day };
}

export function addDays({ y, m, d }, n) {
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
}

/** « 13:30 » à une date et dans un fuseau donnés → timestamp. */
export function localToMs({ y, m, d }, hhmm, tz) {
  const [hour, minute] = hhmm.split(':').map(Number);
  const wanted = Date.UTC(y, m - 1, d, hour, minute);
  let ms = wanted;
  for (let i = 0; i < 2; i++) {
    const p = parts(ms, tz);
    ms += wanted - Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
  }
  return ms;
}

export const clock = (ms, tz) => ms == null ? '—'
  : new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: tz }).format(ms);

/** Horaires de la mosquée choisie ; null là où l'utilisateur n'a rien renseigné. */
export function mosqueTimes(mosque, calculated, date, tz) {
  const friday = new Date(Date.UTC(date.y, date.m - 1, date.d)).getUTCDay() === 5;
  const out = {};
  for (const { id, info } of PRAYERS) {
    if (info) continue;
    const entry = mosque?.times?.[id];
    if (id === 'dhuhr' && friday && mosque?.jumua) out[id] = localToMs(date, mosque.jumua, tz);
    else if (entry?.type === 'fixed' && entry.value) out[id] = localToMs(date, entry.value, tz);
    else if (entry?.type === 'offset' && calculated[id]) out[id] = calculated[id] + Number(entry.value || 0) * 60e3;
    else out[id] = null;
  }
  return out;
}
