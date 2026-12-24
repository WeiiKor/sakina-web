// Calendrier hégirien (Umm al-Qura), qibla et zakat : calculs purs.

const DAY = 864e5;
const hijriFormat = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { timeZone: 'UTC', year: 'numeric', month: 'numeric', day: 'numeric' });

/** ms (midi UTC du jour civil) → { y, m, d } hégirien. */
export function hijri(ms) {
  const p = Object.fromEntries(hijriFormat.formatToParts(ms).map((x) => [x.type, parseInt(x.value, 10)]));
  return { y: p.year, m: p.month, d: p.day };
}

// fast : jeûne recommandé ce jour-là.
const EVENTS = {
  '1/1': { name: 'Nouvel an hégirien' },
  '1/9': { name: 'Tassou‘a', fast: true },
  '1/10': { name: 'Achoura', fast: true },
  '3/12': { name: 'Naissance du Prophète ﷺ (date traditionnelle)' },
  '7/27': { name: 'Isra et Mi‘raj (date traditionnelle)' },
  '8/15': { name: 'Mi-Cha‘ban' },
  '9/1': { name: 'Début du Ramadan' },
  '9/27': { name: '27e nuit du Ramadan (la veille au soir)' },
  '10/1': { name: 'Aïd al-Fitr', feast: true },
  '12/9': { name: 'Jour de Arafat', fast: true },
  '12/10': { name: 'Aïd al-Adha', feast: true },
};
export const eventOn = ({ m, d }) => EVENTS[`${m}/${d}`] || null;

/** Jeûne recommandé : jours blancs (13, 14, 15), Achoura, Arafat. Jamais pendant les fêtes ni les jours de tachriq. */
export function fastingDay({ m, d }) {
  if (m === 9 || (m === 12 && d >= 10 && d <= 13)) return false;
  return Boolean(eventOn({ m, d })?.fast) || (d >= 13 && d <= 15);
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

export function upcomingEvents(ms, count = 6) {
  const out = [];
  for (let t = ms; out.length < count && t < ms + 400 * DAY; t += DAY) {
    const event = eventOn(hijri(t));
    if (event) out.push({ ms: t, ...event });
  }
  return out;
}

/** Ramadan en cours, sinon le prochain. */
export function ramadan(ms) {
  for (let offset = 0; offset < 13; offset++) {
    const days = hijriMonth(ms, offset);
    if (days[0].h.m === 9) return days;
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
