// Le ciel de la page Horaires : couleurs selon la hauteur réelle du soleil, soleil jusqu'à l'Isha, puis phases de la lune.

import { h, svg } from './ui.js';
import { settings } from './store.js';
import { t, RTL } from './i18n.js';
import { sunAltitude, addDays, clock, localToMs, dateIn } from './prayer-times.js';
import { DAILY_PRAYERS, today, timesFor, mainTime, lastThirdOf } from './schedule.js';
import { moonAge, moonLight, nextNewMoon, phaseName } from './moon.js';

const W = 360;
const H = 190;
const GROUND = 148;  // hauteur de l'horizon dans le dessin
const RISE = 104;    // hauteur de la course au-dessus de l'horizon

// Hauteur du soleil en degrés → [haut du ciel, milieu, horizon, colline lointaine, colline proche]
const SKIES = [
  [-18, '#0c1226', '#161d3a', '#2a2f52', '#1a1c33', '#10111f'],
  [-10, '#141a3a', '#2a2b56', '#5a4468', '#25213c', '#151425'],
  [-4, '#27315f', '#5a4a78', '#d08a64', '#3a2c40', '#211a28'],
  [1, '#35558a', '#8a7f9c', '#f3b072', '#6b4c46', '#3d2c2c'],
  [9, '#2f6695', '#6f9dba', '#f4d6a4', '#a07a55', '#6a4d38'],
  [28, '#2a6a9f', '#5b9cc6', '#d3e6e6', '#bd9a6c', '#7e6044'],
];

const channel = (hex, i) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
const mix = (a, b, k) => `rgb(${[0, 1, 2].map((i) => Math.round(channel(a, i) + (channel(b, i) - channel(a, i)) * k)).join(' ')})`;

function colors(altitude) {
  const at = Math.min(SKIES.at(-1)[0], Math.max(SKIES[0][0], altitude));
  const i = Math.max(1, SKIES.findIndex((row) => row[0] >= at));
  const [low, high] = [SKIES[i - 1], SKIES[i]];
  const k = (at - low[0]) / (high[0] - low[0]);
  return low.slice(1).map((c, n) => mix(c, high[n + 1], k));
}

function moon(x, y, r, age, south, halo) {
  const waning = age > 0.5;
  const p = waning ? 1 - age : age; // 0 nouvelle, 0,5 pleine
  const rx = Math.abs(Math.cos(2 * Math.PI * p)) * r;
  const lit = `M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${rx.toFixed(2)} ${r} 0 0 ${p < 0.25 ? 0 : 1} 0 ${-r}Z`;
  return svg('g', { transform: `translate(${x} ${y}) rotate(-18) scale(${waning !== south ? -1 : 1} 1)` },
    halo && svg('circle', { r: r * 2.8, fill: 'url(#moon-halo)' }) || '',
    svg('circle', { r, class: 'moon-dark' }), svg('path', { d: lit, class: 'moon-lit' }));
}

// Étoiles à places fixes, plus serrées en haut.
const STARS = Array.from({ length: 46 }, (_, i) => {
  const a = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
  const b = Math.abs(Math.sin(i * 78.233) * 12543.123) % 1;
  return [a * W, -90 + b * (GROUND + 60), 0.5 + ((i * 7) % 10) / 11];
});

const gradient = (id, stops) => svg('radialGradient', { id }, ...stops.map(([offset, color, opacity]) => svg('stop', { offset, 'stop-color': color, 'stop-opacity': opacity })));

/** Le temps en cours : une course du lever du soleil à l'Isha, en passant par le Maghrib, puis la nuit jusqu'au lever suivant. */
function span(now) {
  const { tz, lat, lon } = settings.place;
  const day = today();
  const turns = [-1, 0, 1].flatMap((n) => {
    const times = timesFor(addDays(day, n));
    const { sunrise, maghrib } = times.calc;
    return [sunrise && { at: sunrise, night: false }, maghrib && { at: Math.max(maghrib, mainTime(times, 'isha') || 0), night: true, set: maghrib }];
  }).filter(Boolean).sort((a, b) => a.at - b.at);
  const before = turns.findLast((x) => x.at <= now);
  const after = turns.find((x) => x.at > now);
  if (before && after && before.night !== after.night) return { night: before.night, from: before.at, to: after.at, set: after.set };
  // Près des pôles, le soleil peut ne pas se lever ou ne pas se coucher : on montre la journée entière.
  const start = localToMs(day, '00:00', tz);
  return { night: sunAltitude(now, lat, lon) <= -0.833, from: start, to: start + 864e5, set: start + 864e5 };
}

/** Dernier tiers de la nuit en cours : son début, « en cours », ou rien une fois le Fajr entré. */
function thirdLabel(now, sunrise, tz) {
  const third = [-1, 0].map((n) => lastThirdOf(addDays(today(), n))).find((x) => x && x.to > now && x.from < sunrise);
  if (!third) return '';
  return now >= third.from ? t('Dernier tiers en cours') : `${t('Dernier tiers')} ${clock(third.from, tz)}`;
}

function newMoonText(now, tz) {
  const at = dateIn(nextNewMoon(now), tz);
  const day = today();
  const days = Math.round((Date.UTC(at.y, at.m - 1, at.d) - Date.UTC(day.y, day.m - 1, day.d)) / 864e5);
  return t(days < 1 ? 'Nouvelle lune aujourd’hui' : days === 1 ? 'Nouvelle lune demain' : `Nouvelle lune dans ${days} jours`);
}

/** Rend la carte du ciel, avec le contenu donné par-dessus. */
export function skyCard(next, ...content) {
  const now = Date.now();
  const { lat, lon, tz } = settings.place;
  const { night, from, to, set } = span(now);
  // Dès le Maghrib, le ciel passe en nuit, plus vite qu'en vrai.
  const altitude = sunAltitude(now, lat, lon) - (!night && now > set ? 7 * Math.min(1, (now - set) / 72e4) : 0);
  const [top, middle, low, far, near] = colors(altitude);
  const dark = Math.min(1, Math.max(0, (-altitude - 5) / 9)); // étoiles
  const warm = Math.max(0, 1 - Math.abs(altitude + 1) / 9);   // lueur du lever et du coucher
  const morning = night || now < (from + set) / 2;

  const text = (content, x, y, cls) => { const el = svg('text', { x: x.toFixed(1), y: y.toFixed(1), class: cls }); el.textContent = content; return el; };
  const hills = [
    svg('path', { d: `M0 ${GROUND + 4}C50 ${GROUND - 12} 96 ${GROUND - 10} 150 ${GROUND + 2}S270 ${GROUND - 14} ${W} ${GROUND - 2}V${H}H0Z`, fill: far }),
    svg('path', { d: `M198 ${GROUND + 9}v-15h3v-3c0-7 6-9 10-14 4 5 10 7 10 14v3h3v15ZM232 ${GROUND + 9}v-33h-1.500v-2h1.500v-5l2.500-6 2.500 6v5h1.500v2h-1.500v33ZM210.400 ${GROUND - 23}v-5h1.200v5Z`, fill: near, transform: `translate(${night ? 54 : 0})` }),
    svg('path', { d: `M0 ${GROUND + 16}C70 ${GROUND + 2} 128 ${GROUND + 22} 200 ${GROUND + 12}S310 ${GROUND + 2} ${W} ${GROUND + 12}V${H}H0Z`, fill: near })];

  const scene = svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'scene', role: 'img', 'aria-label': t(night ? 'Ciel de nuit, avec les phases de la lune' : 'Ciel du jour, avec le soleil et les prières placés sur sa course') },
    svg('defs', {},
      gradient('sun-halo', [[0, '#fff6d8', 0.95], [0.16, '#ffe9ad', 0.62], [0.42, '#ffd98a', 0.22], [1, '#ffd98a', 0]]),
      gradient('sun-disc', [[0, '#fffdf2', 1], [0.6, '#fff0b8', 1], [1, '#ffd766', 1]]),
      gradient('moon-halo', [[0, '#eef0ff', 0.32], [1, '#eef0ff', 0]]),
      gradient('glow', [[0, '#ffb066', 0.85], [0.5, '#ff9a5c', 0.3], [1, '#ff9a5c', 0]])),
    svg('g', { opacity: dark.toFixed(2) }, ...STARS.map(([cx, cy, r]) => svg('circle', { cx: cx.toFixed(1), cy: cy.toFixed(1), r: r.toFixed(2), class: 'star-dot' }))),
    svg('ellipse', { cx: morning ? 20 : W - 20, cy: GROUND, rx: 210, ry: 92, fill: 'url(#glow)', opacity: warm.toFixed(2) }));

  if (night) {
    // La lune de cette nuit au milieu, celles des trois nuits d'avant et d'après autour.
    const age = moonAge(now);
    scene.append(
      ...[-3, -2, -1, 1, 2, 3].map((n) => svg('g', { opacity: 0.75 - Math.abs(n) * 0.12 }, moon(W / 2 + Math.sign(n) * (12 + Math.abs(n) * 44), 70 + n * n * 1.8, 9, moonAge(now + n * 864e5), lat < 0))),
      moon(W / 2, 70, 21, age, lat < 0, true),
      text(`${t(phaseName(age))} · ${RTL ? `\u2066${Math.round(moonLight(age) * 100)}%\u2069` : `${Math.round(moonLight(age) * 100)} %`}`, W / 2, 113, 'sky-label strong'),
      text(newMoonText(now, tz), W / 2, 128, 'sky-label'),
      ...hills, text(thirdLabel(now, to, tz), 14, H - 13, 'sky-edge first'), text(`↑ ${clock(to, tz)}`, W - 14, H - 13, 'sky-edge last'));
  } else {
    const x = (ms) => 26 + Math.min(1, Math.max(0, (ms - from) / (to - from))) * (W - 56);
    // Au-dessus de l'horizon jusqu'au Maghrib, puis dessous jusqu'à l'Isha.
    const y = (ms) => (ms <= set ? GROUND - 6 - Math.sin(Math.PI * Math.max(0, (ms - from) / (set - from))) * (RISE - 12) : GROUND - 6 + Math.sin((Math.PI / 2) * Math.min(1, (ms - set) / (to - set))) * 14);
    const path = (a, b) => svg('path', { d: Array.from({ length: 41 }, (_, i) => a + ((b - a) * i) / 40).map((ms, i) => `${i ? 'L' : 'M'}${x(ms).toFixed(1)} ${y(ms).toFixed(1)}`).join(''), class: 'course' });
    const [sx, sy] = [x(now), y(now)];
    const prayers = [-1, 0, 1].flatMap((n) => { const times = timesFor(addDays(today(), n)); return DAILY_PRAYERS.map((p) => ({ p, at: p.id === 'maghrib' ? times.calc.maghrib : mainTime(times, p.id) })); }).filter(({ at }) => at > from && at <= to + 6e4);
    const stops = prayers.flatMap(({ p, at }) => [svg('circle', { cx: x(at).toFixed(1), cy: y(at).toFixed(1), r: next?.id === p.id ? 4.2 : 3, class: 'stop' }),
      Math.hypot(x(at) - sx, y(at) - 9 - sy) > 34 ? text(p.fr, Math.min(x(at), W - 22), y(at) - 9, next?.id === p.id ? 'sky-label strong' : 'sky-label') : '']);
    const down = now > set;
    const sun = down
      ? svg('g', { transform: `translate(${sx.toFixed(1)} ${sy.toFixed(1)})` }, svg('circle', { r: 26, fill: 'url(#glow)' }), svg('circle', { r: 6.5, fill: '#ffb066' }))
      : svg('g', { class: 'sun', transform: `translate(${sx.toFixed(1)} ${sy.toFixed(1)})` },
        svg('circle', { r: 78, fill: 'url(#sun-halo)' }),
        svg('g', { class: 'rays' }, ...Array.from({ length: 12 }, (_, i) => svg('path', { d: 'M-1.7 -20L0 -30L1.7 -20Z', transform: `rotate(${i * 30})` }))),
        svg('circle', { r: 15.5, fill: 'url(#sun-disc)' }));
    scene.append(path(from, set), ...(down ? [] : [sun]), ...hills, path(set, to), ...(down ? [sun] : []), ...stops,
      text(`↑ ${clock(from, tz)}`, 14, H - 13, 'sky-edge first'), text(`↓ ${clock(set, tz)}`, W - 14, H - 13, 'sky-edge last'));
  }

  return h('section', { class: 'sky', style: `background:linear-gradient(${top}, ${middle} 52%, ${low} 82%)`, 'aria-label': 'Prochaine prière' }, ...content, scene);
}
