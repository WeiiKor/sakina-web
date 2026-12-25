// Le ciel de la page Horaires : couleurs selon la hauteur réelle du soleil, soleil le jour, lune à sa phase la nuit.

import { h, svg } from './ui.js';
import { settings } from './store.js';
import { t } from './i18n.js';
import { sunAltitude, addDays, clock, localToMs } from './prayer-times.js';
import { DAILY_PRAYERS, today, timesFor } from './schedule.js';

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

/** Âge de la lune, de 0 (nouvelle) à 1, d'après la durée moyenne d'une lunaison. Précis à un jour près. */
const moonAge = (now) => ((((now - Date.UTC(2000, 0, 6, 18, 14)) / 864e5) % 29.530588) + 29.530588) % 29.530588 / 29.530588;

function moon(x, y, r, now, south) {
  const age = moonAge(now);
  const waning = age > 0.5;
  const p = waning ? 1 - age : age; // 0 nouvelle, 0,5 pleine
  const rx = Math.abs(Math.cos(2 * Math.PI * p)) * r;
  const lit = `M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${rx.toFixed(2)} ${r} 0 0 ${p < 0.25 ? 0 : 1} 0 ${-r}Z`;
  return svg('g', { transform: `translate(${x} ${y}) rotate(-18) scale(${waning !== south ? -1 : 1} 1)` },
    svg('circle', { r: r * 3.2, fill: 'url(#moon-halo)' }),
    svg('circle', { r, class: 'moon-dark' }), svg('path', { d: lit, class: 'moon-lit' }));
}

// Étoiles à places fixes, plus serrées en haut.
const STARS = Array.from({ length: 46 }, (_, i) => {
  const a = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
  const b = Math.abs(Math.sin(i * 78.233) * 12543.123) % 1;
  return [a * W, -90 + b * (GROUND + 60), 0.5 + ((i * 7) % 10) / 11];
});

const gradient = (id, stops) => svg('radialGradient', { id }, ...stops.map(([offset, color, opacity]) => svg('stop', { offset, 'stop-color': color, 'stop-opacity': opacity })));

/** Début et fin du jour ou de la nuit en cours. */
function span(now) {
  const { tz, lat, lon } = settings.place;
  const day = today();
  const of = (n) => timesFor(addDays(day, n)).calc;
  const here = of(0);
  const up = sunAltitude(now, lat, lon) > -0.833;
  const { sunrise, maghrib } = here;
  if (sunrise && maghrib) {
    if (now >= sunrise && now < maghrib) return { night: false, from: sunrise, to: maghrib };
    if (now < sunrise) { const eve = of(-1).maghrib; if (eve) return { night: true, from: eve, to: sunrise }; }
    if (now >= maghrib) { const dawn = of(1).sunrise; if (dawn) return { night: true, from: maghrib, to: dawn }; }
  }
  // Près des pôles, le soleil peut ne pas se lever ou ne pas se coucher : on montre la journée entière.
  const start = localToMs(day, '00:00', tz);
  return { night: !up, from: start, to: start + 864e5 };
}

/** Rend la carte du ciel, avec le contenu donné par-dessus. */
export function skyCard(next, ...content) {
  const now = Date.now();
  const { lat, lon, tz } = settings.place;
  const altitude = sunAltitude(now, lat, lon);
  const [top, middle, low, far, near] = colors(altitude);
  const { night, from, to } = span(now);

  const share = (ms) => Math.min(1, Math.max(0, (ms - from) / (to - from)));
  const x = (ms) => 34 + share(ms) * (W - 68);
  const y = (ms) => GROUND - 6 - Math.sin(Math.PI * share(ms)) * (RISE - 12);
  const line = Array.from({ length: 41 }, (_, i) => from + ((to - from) * i) / 40);
  const [sx, sy] = [x(now), y(now)];
  const dark = Math.min(1, Math.max(0, (-altitude - 5) / 9)); // étoiles
  const warm = Math.max(0, 1 - Math.abs(altitude + 1) / 9);   // lueur du lever et du coucher
  const morning = night ? share(now) > 0.5 : share(now) < 0.5;

  const label = (ms, name, strong) => {
    const el = svg('text', { x: x(ms).toFixed(1), y: (y(ms) - 9).toFixed(1), class: strong ? 'sky-label strong' : 'sky-label' });
    el.textContent = name;
    return el;
  };
  const prayers = [-1, 0, 1].flatMap((n) => { const { calc } = timesFor(addDays(today(), n)); return DAILY_PRAYERS.map((p) => ({ p, at: calc[p.id] })); })
    .filter(({ at }) => at > from + 6e5 && at < to - 6e5);
  const edge = (ms, side) => { const el = svg('text', { x: side < 0 ? 14 : W - 14, y: H - 13, class: `sky-edge ${side < 0 ? 'first' : 'last'}` }); el.textContent = `${side < 0 === night ? '↓' : '↑'} ${clock(ms, tz)}`; return el; };

  const scene = svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'scene', role: 'img', 'aria-label': t(night ? 'Ciel de nuit, avec la lune et les prières de la nuit' : 'Ciel du jour, avec le soleil et les prières placés sur sa course') },
    svg('defs', {},
      gradient('sun-halo', [[0, '#fff6d8', 0.95], [0.16, '#ffe9ad', 0.62], [0.42, '#ffd98a', 0.22], [1, '#ffd98a', 0]]),
      gradient('sun-disc', [[0, '#fffdf2', 1], [0.6, '#fff0b8', 1], [1, '#ffd766', 1]]),
      gradient('moon-halo', [[0, '#eef0ff', 0.32], [1, '#eef0ff', 0]]),
      gradient('glow', [[0, '#ffb066', 0.85], [0.5, '#ff9a5c', 0.3], [1, '#ff9a5c', 0]])),
    svg('g', { opacity: dark.toFixed(2) }, ...STARS.map(([cx, cy, r]) => svg('circle', { cx: cx.toFixed(1), cy: cy.toFixed(1), r: r.toFixed(2), class: 'star-dot' }))),
    svg('ellipse', { cx: morning ? 20 : W - 20, cy: GROUND, rx: 210, ry: 92, fill: 'url(#glow)', opacity: warm.toFixed(2) }),
    svg('path', { d: line.map((ms, i) => `${i ? 'L' : 'M'}${x(ms).toFixed(1)} ${y(ms).toFixed(1)}`).join(''), class: 'course' }),
    ...prayers.flatMap(({ p, at }) => [svg('circle', { cx: x(at).toFixed(1), cy: y(at).toFixed(1), r: next?.at === at ? 4.2 : 3, class: 'stop' }), Math.hypot(x(at) - sx, y(at) - 9 - sy) > 34 ? label(at, p.fr, next?.at === at) : ""]),
    night ? moon(sx.toFixed(1), sy.toFixed(1), 13, now, lat < 0) : svg('g', { class: 'sun', transform: `translate(${sx.toFixed(1)} ${sy.toFixed(1)})` },
      svg('circle', { r: 78, fill: 'url(#sun-halo)' }),
      svg('g', { class: 'rays' }, ...Array.from({ length: 12 }, (_, i) => svg('path', { d: 'M-1.7 -20L0 -30L1.7 -20Z', transform: `rotate(${i * 30})` }))),
      svg('circle', { r: 15.5, fill: 'url(#sun-disc)' })),
    // Collines, puis une mosquée au loin.
    svg('path', { d: `M0 ${GROUND + 4}C50 ${GROUND - 12} 96 ${GROUND - 10} 150 ${GROUND + 2}S270 ${GROUND - 14} ${W} ${GROUND - 2}V${H}H0Z`, fill: far }),
    svg('path', { d: `M252 ${GROUND + 9}v-15h3v-3c0-7 6-9 10-14 4 5 10 7 10 14v3h3v15ZM286 ${GROUND + 9}v-33h-1.500v-2h1.500v-5l2.500-6 2.500 6v5h1.500v2h-1.500v33ZM264.400 ${GROUND - 23}v-5h1.200v5Z`, fill: near }),
    svg('path', { d: `M0 ${GROUND + 16}C70 ${GROUND + 2} 128 ${GROUND + 22} 200 ${GROUND + 12}S310 ${GROUND + 2} ${W} ${GROUND + 12}V${H}H0Z`, fill: near }),
    edge(from, -1), edge(to, 1));

  return h('section', { class: 'sky', style: `background:linear-gradient(${top}, ${middle} 52%, ${low} 82%)`, 'aria-label': 'Prochaine prière' }, ...content, scene);
}
