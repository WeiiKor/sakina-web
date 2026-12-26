// Pages rattachées aux Prières (qibla, calendrier, Ramadan, suivi, zakat) et aux Adhkar (tasbih).

import { h, svg, icon, segmented, toast, undoable, openPanel, subHead, part } from './ui.js';
import { settings, save } from './store.js';
import { LANG, LOCALE, t } from './i18n.js';
import { DAILY_PRAYERS, timesFor, mainTime, aroundNow } from './schedule.js';
import { clock, dateIn } from './prayer-times.js';
import { isTicked, toggleTick } from './progress.js';
import { locate, withCity, distanceKm } from './mosques.js';
import { hawlSection } from './hawl.js';
import { CURRENCIES, KARATS, metalPrices } from './metals.js';
import { hijriText, eventsOn, hijriMonth, upcoming, ramadan, qibla, KAABA, zakat } from './calendar.js';
import { KINDS, EVENTS } from './events.js';
import { L, proofList } from './salat-view.js';
import { kaaba, kaabaIcon } from './kaaba.js';
import { hadithPage } from './hadith-view.js';
import { isHadithRead } from './hadith-day.js';
import { startCompass, openCalibration } from './compass.js';

const head = (title, back = '#/prieres') => subHead(title, back);

/** Midi UTC du jour en cours, dans le fuseau du lieu choisi : le même jour que les horaires, les widgets et la montre. */
const noon = () => { const { y, m, d } = dateIn(Date.now(), settings.place?.tz || Intl.DateTimeFormat().resolvedOptions().timeZone); return Date.UTC(y, m - 1, d, 12); };
const date = (ms, options) => new Intl.DateTimeFormat(LOCALE, { timeZone: 'UTC', ...options }).format(ms);
const civil = (ms) => { const d = new Date(ms); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() }; };
const needPlace = () => h('p', { class: 'state' }, 'Choisis d’abord ta ville dans Horaires.');

/* ---------- Qibla ---------- */

function qiblaPage(root) {
  let place = settings.place;
  let compass = null;
  let state = '';
  let closed = false;
  const dial = svg('g', {});
  const house = svg('g', {}); // la Kaaba, qui reste droite quand le cadran tourne
  const status = h('p', { class: 'qibla-status', role: 'status' });
  const quality = h('p', { class: 'muted note', role: 'status' });
  const start = h('button', { type: 'button', class: 'btn primary', onclick: () => enable(true) }, icon('compass'), 'Activer la boussole');

  const say = (next, text) => { if (state !== next) { state = next; status.textContent = t(text); } };
  const wrap = (a) => ((a % 360) + 540) % 360 - 180;

  const stand = (heading) => house.setAttribute('transform', `translate(0 -127) rotate(${(heading - qibla(place)).toFixed(2)})`);

  /** Appelé à chaque image, avec un cap déjà lissé. */
  const turn = (heading) => {
    dial.setAttribute('transform', `rotate(${(-heading).toFixed(2)})`);
    stand(heading);
    const gap = wrap(qibla(place) - heading);
    // Deux seuils, pour que le message ne clignote pas à la limite.
    const aligned = Math.abs(gap) < (state === 'ok' ? 7 : 3.5);
    if (aligned && state !== 'ok') navigator.vibrate?.(80);
    root.querySelector('.compass')?.classList.toggle('aligned', aligned);
    if (aligned) say('ok', 'Tu es face à la qibla.');
    else if (Math.abs(gap) < 170 || !state) say(gap > 0 ? 'right' : 'left', gap > 0 ? 'Tourne vers la droite.' : 'Tourne vers la gauche.');
  };
  const level = (accuracy) => {
    quality.textContent = t(accuracy == null ? '' : accuracy < 0 || accuracy > 30 ? 'Précision faible : recalibre la boussole.' : accuracy > 15 ? 'Précision moyenne.' : 'Bonne précision.');
    quality.classList.toggle('doubtful', accuracy != null && (accuracy < 0 || accuracy > 30));
  };

  async function enable(asked) {
    if (compass) return;
    const made = await startCompass({ onturn: turn, onaccuracy: level, asked });
    if (closed) { made.stop?.(); return; }
    if (made.error) { if (asked) toast(made.error); return; }
    if (made.waiting) return; // Safari attend un toucher
    compass = made;
    start.hidden = true;
    setTimeout(() => { if (!closed && !state) { say('none', 'Pas de boussole sur cet appareil. Sers-toi de l’angle indiqué.'); quality.textContent = ''; } }, 2500);
  }

  const draw = () => {
    if (!place) { root.replaceChildren(head('Qibla'), needPlace()); return; }
    const angle = qibla(place);
    const label = (text, a) => { const el = svg('text', { x: 0, y: -108, transform: `rotate(${a})`, class: a ? 'cardinal' : 'cardinal north' }); el.textContent = text; return el; };
    dial.replaceChildren(
      svg('circle', { r: 128, class: 'dial' }),
      ...Array.from({ length: 72 }, (_, i) => svg('line', { y1: -128, y2: i % 9 ? -122 : -116, transform: `rotate(${i * 5})`, class: 'tick' })),
      label('N', 0), label('E', 90), label('S', 180), label(LANG === 'fr' ? 'O' : t('O (ouest)'), 270),
      svg('g', { transform: `rotate(${angle})`, class: 'needle' },
        svg('path', { d: 'M0 -92 L11 0 L0 -12 L-11 0 Z' }), house));
    house.replaceChildren(svg('circle', { r: 27, class: 'halo' }), kaaba(19));
    stand(0);
    root.replaceChildren(head('Qibla'), h('div', { class: 'narrow stack center' },
      svg('svg', { viewBox: '-160 -160 320 320', class: 'compass', role: 'img', 'aria-label': t('Direction de la qibla') }, svg('path', { d: 'M0 -158 l7 -1 l-7 12 l-7 -12z', class: 'top-mark' }), dial),
      status, start, quality,
      h('p', { class: 'big num' }, `${Math.round(angle)}°`),
      h('p', { class: 'muted' }, 'depuis le nord, dans le sens des aiguilles d’une montre'),
      h('p', { class: 'muted' }, `${Math.round(distanceKm(place, KAABA)).toLocaleString(LOCALE)} km de La Mecque, depuis ${place.name}`),
      h('div', { class: 'row wrap' },
        h('button', { type: 'button', class: 'btn', onclick: () => openCalibration() }, icon('repeat'), 'Recalibrer'),
        h('button', { type: 'button', class: 'btn', onclick: async () => { try { const found = await withCity(await locate(30000)); if (!closed) { place = found; draw(); } } catch (e) { toast(e.message); } } }, icon('pin'), 'Actualiser ma position')),
      h('p', { class: 'muted note' }, 'Tiens le téléphone à plat, loin du métal, des aimants et d’une coque aimantée.')));
  };
  draw();
  if (place) enable(false);
  return () => { closed = true; compass?.stop(); };
}

/* ---------- Calendrier hégirien ---------- */

const span = (ms, end) => (end > ms
  ? `${date(ms, { day: 'numeric', month: 'short' })} – ${date(end, { day: 'numeric', month: 'short', year: 'numeric' })}`
  : date(ms, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));

/** Sens, origine et preuves d'un jour. */
function eventDetails(event, when) {
  return h('article', { class: 'event stack' },
    h('div', { class: 'row wrap' }, h('span', { class: `kind ${event.kind}` }, L(KINDS[event.kind])),
      event.debated && h('span', { class: 'kind debated' }, 'Date ou pratique discutée')),
    when && h('p', { class: 'muted' }, when),
    h('p', {}, L(event.what)),
    h('div', {}, h('h3', {}, 'D’où ça vient'), h('p', {}, L(event.from))),
    h('div', {}, h('h3', {}, 'Ce que l’on fait'), h('p', {}, L(event.act))),
    proofList(event.p));
}

const openEvent = (event, when) => openPanel(L(event.name), eventDetails(event, when));

function openDay(ms) {
  const events = eventsOn(ms);
  openPanel(hijriText(ms),
    h('p', { class: 'muted' }, date(ms, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })),
    events.length ? h('ul', { class: 'menu flat' }, events.map((e) => h('li', {}, h('button', { type: 'button', onclick: () => openEvent(e) },
      h('span', { class: `mark ${e.kind}` }), h('span', { class: 'menu-text' }, h('strong', {}, L(e.name)), h('span', { class: 'muted' }, L(e.what))), icon('next')))))
      : h('p', {}, 'Rien de particulier ce jour-là.'));
}

function calendarPage(root) {
  let offset = 0;
  const today = noon();
  const weekdays = Array.from({ length: 7 }, (_, i) => date(Date.UTC(2024, 0, 1 + i, 12), { weekday: 'short' }));
  const month = h('div', { class: 'card' });

  const drawMonth = (step = 0) => {
    const days = hijriMonth(today, offset);
    const lead = (new Date(days[0].ms).getUTCDay() + 6) % 7;
    const cell = ({ ms, h: x }) => {
      const events = eventsOn(ms).filter((e) => !e.weekly);
      const kinds = ['fast', 'feast', 'date'].filter((k) => events.some((e) => e.kind === k));
      return h('button', {
        type: 'button', class: ['cell', ms === today && 'today', kinds[0]].filter(Boolean).join(' '), onclick: () => openDay(ms),
        'aria-label': [date(ms, { day: 'numeric', month: 'long' }), ...events.map((e) => L(e.name))].join(', '),
      }, h('b', { class: 'num' }, String(x.d)), h('small', { class: 'num' }, date(ms, { day: 'numeric' })),
      kinds.length > 0 && h('span', { class: 'dots' }, kinds.map((k) => h('i', { class: k }))));
    };
    month.replaceChildren(
      h('div', { class: 'day-nav' },
        h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Mois précédent', onclick: () => { offset--; drawMonth(-1); } }, icon('back')),
        h('button', { type: 'button', class: 'day', onclick: () => { const from = offset; offset = 0; drawMonth(Math.sign(-from)); } },
          h('strong', {}, hijriText(days[0].ms, { day: false })),
          h('span', { class: 'muted' }, `${date(days[0].ms, { day: 'numeric', month: 'short' })} – ${date(days.at(-1).ms, { day: 'numeric', month: 'short', year: 'numeric' })}`)),
        h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Mois suivant', onclick: () => { offset++; drawMonth(1); } }, icon('next'))),
      h('div', { class: `month${step ? ` from-${step > 0 ? 'end' : 'start'}` : ''}` },
        weekdays.map((w) => h('span', { class: 'weekday' }, w)),
        Array.from({ length: lead }, () => h('span')),
        days.map(cell)),
      h('p', { class: 'muted note legend-line' }, Object.entries(KINDS).map(([k, name]) => [h('i', { class: `mark ${k}` }), h('span', {}, L(name))])));
  };
  drawMonth();

  const row = ({ event, ms, end, now }) => {
    const left = Math.round((ms - today) / 864e5);
    return h('li', {}, h('button', { type: 'button', onclick: () => openEvent(event, span(ms, end)) },
      h('span', { class: 'menu-text' }, h('strong', {}, L(event.name)), h('span', { class: 'muted' }, span(ms, end))),
      h('span', { class: now ? 'soon now' : 'soon num' }, now ? 'En ce moment' : `J−${left}`), icon('next')));
  };
  const family = (kind, hint, extra) => part(L(KINDS[kind]), hint, h('ul', { class: `menu ${kind}` }, extra, upcoming(today, kind).map(row)));
  const weekly = EVENTS.find((e) => e.id === 'weekly');

  root.replaceChildren(head('Calendrier hégirien'), h('div', { class: 'two-cols' }, month, h('div', { class: 'parts' },
    family('fast', 'Touche une ligne pour savoir pourquoi et comment.', h('li', {}, h('button', { type: 'button', onclick: () => openEvent(weekly) },
      h('span', { class: 'menu-text' }, h('strong', {}, L(weekly.name)), h('span', { class: 'muted' }, 'Chaque semaine')), icon('next')))),
    family('feast', 'On ne jeûne pas ces jours-là.'),
    family('date', 'Dates connues, parfois discutées.'),
    h('p', { class: 'muted note' }, 'Calendrier calculé (Umm al-Qura). Selon l’observation de la lune dans ton pays, les dates peuvent changer d’un jour. Textes à faire relire par une personne de science.'))));
}

/* ---------- Ramadan ---------- */

const counterRow = (label, value, onchange) => {
  const out = h('span', { class: 'num count' }, String(value));
  const set = (v) => { value = Math.max(0, v); out.textContent = value; onchange(value); };
  return h('div', { class: 'setting' }, h('span', {}, label), h('span', { class: 'stepper' },
    h('button', { type: 'button', class: 'icon-btn', 'aria-label': '−', onclick: () => set(value - 1) }, '−'), out,
    h('button', { type: 'button', class: 'icon-btn', 'aria-label': '+', onclick: () => set(value + 1) }, '+')));
};

const tickBox = (checked, label, onchange) => h('input', { type: 'checkbox', class: 'tick', checked, 'aria-label': label, onchange: (e) => onchange(e.target.checked) });

function ramadanPage(root) {
  if (!settings.place) { root.replaceChildren(head('Ramadan'), needPlace()); return undefined; }
  const today = noon();
  const current = ramadan(today);
  const now = current.some((d) => d.ms === today);
  const { tz } = settings.place;
  const left = h('p', { class: 'big num' });
  const what = h('p', { class: 'muted' });
  const tick = () => {
    if (!now) { left.textContent = String(Math.round((current[0].ms - today) / 864e5)); what.textContent = t('jours avant le Ramadan'); return; }
    const next = aroundNow().find((p) => p.at > Date.now() && ['fajr', 'maghrib'].includes(p.id));
    const min = Math.ceil((next.at - Date.now()) / 60e3);
    left.textContent = `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`;
    what.textContent = t(next.id === 'maghrib' ? 'avant l’iftar' : 'avant le début du jeûne');
  };
  tick();
  const timer = setInterval(tick, 15000);

  let years = 0;
  const month = h('div', { class: 'stack' });
  const drawMonth = (step = 0) => {
    const days = ramadan(today, years);
    const year = days[0].h.y;
    const fasted = new Set(settings.fasted[year] || []);
    const count = h('p', { class: 'muted num', role: 'status' });
    const keep = () => { save({ fasted: { ...settings.fasted, [year]: [...fasted] } }); count.textContent = t(`${fasted.size} jours cochés sur ${days.length}`); };
    count.textContent = t(`${fasted.size} jours cochés sur ${days.length}`);
    const all = () => {
      const full = fasted.size === days.length;
      days.forEach(({ h: x }) => { if (full) fasted.delete(x.d); else fasted.add(x.d); });
      undoable(full ? 'Tout est décoché.' : 'Tout est coché.', ['fasted'], () => { keep(); drawMonth(); }, () => drawMonth());
    };
    month.replaceChildren(
      h('div', { class: 'day-nav' },
        h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Année précédente', disabled: years <= -5, onclick: () => { years--; drawMonth(-1); } }, icon('back')),
        h('div', { class: 'day' }, h('strong', {}, `Ramadan ${year}`), h('span', { class: 'muted' }, span(days[0].ms, days.at(-1).ms))),
        h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Année suivante', disabled: years >= 1, onclick: () => { years++; drawMonth(1); } }, icon('next'))),
      h('div', { class: 'setting' }, count, h('button', { type: 'button', class: 'btn quiet', onclick: all }, fasted.size === days.length ? 'Tout décocher' : 'Tout cocher')),
      h('table', { class: `times ramadan${step ? ` from-${step > 0 ? 'end' : 'start'}` : ''}` },
        h('thead', {}, h('tr', {}, h('th', {}, 'Jour'), h('th', {}, 'Début'), h('th', {}, 'Iftar'), h('th', {}, 'Jeûné'))),
        h('tbody', {}, days.map(({ ms, h: x }) => {
          const times = timesFor(civil(ms));
          return h('tr', { class: ms === today ? 'next' : null },
            h('th', { scope: 'row' }, h('span', { class: 'num' }, String(x.d)), h('small', { class: 'muted' }, date(ms, { weekday: 'short', day: 'numeric', month: 'short' }))),
            h('td', { class: 'num' }, clock(mainTime(times, 'fajr'), tz)), h('td', { class: 'num' }, clock(mainTime(times, 'maghrib'), tz)),
            h('td', { class: 'tick-cell' }, h('label', {}, tickBox(fasted.has(x.d), `Jeûné ${x.d}`, (on) => { if (on) fasted.add(x.d); else fasted.delete(x.d); keep(); }))));
        }))));
  };
  drawMonth();

  const due = settings.makeup.filter((x) => !x.done).length;
  root.replaceChildren(head('Ramadan'), h('div', { class: 'two-cols' },
    h('div', { class: 'stack' },
      h('div', { class: 'card center' }, left, what, h('p', { class: 'muted' }, span(current[0].ms, current.at(-1).ms))),
      h('a', { class: 'big-link', href: '#/prieres/rattraper' }, icon('check'),
        h('span', { class: 'menu-text' }, h('strong', {}, 'Jours à rattraper'), h('span', { class: 'muted' }, due ? `${due} jour${due > 1 ? 's' : ''} à jeûner` : 'Ajoute-les et coche-les au fur et à mesure')), icon('next')),
      h('p', { class: 'muted note' }, 'Le jeûne commence au Fajr et se termine au Maghrib. Les heures suivent ta source d’horaires et le début du mois dépend de l’annonce dans ton pays.')),
    month));
  return () => clearInterval(timer);
}

/* ---------- Jours de jeûne à rattraper ---------- */

function makeupPage(root) {
  const today = noon();
  const todayKey = new Date(today).toISOString().slice(0, 10);
  const label = (x, i) => (x.year ? `Ramadan ${x.year}, jour ${x.day}` : `Jour ${i + 1}`);
  const add = (items) => { save({ makeup: [...settings.makeup, ...items] }); draw(); };
  let amount = 1;
  let closed = false;

  /** Jours non cochés d'un Ramadan passé que l'utilisateur a commencé à suivre. */
  const missed = () => [-5, -4, -3, -2, -1, 0].flatMap((years) => {
    const days = ramadan(today, years);
    const year = days[0].h.y;
    const marked = settings.fasted[year] || [];
    if (!marked.length || days.at(-1).ms >= today) return [];
    return days.filter(({ h: x }) => !marked.includes(x.d) && !settings.makeup.some((m) => m.year === year && m.day === x.d)).map(({ h: x }) => ({ id: `${year}-${x.d}`, year, day: x.d, done: '' }));
  });

  const draw = () => {
    const list = settings.makeup;
    const due = list.filter((x) => !x.done);
    const done = list.filter((x) => x.done);
    const forgotten = missed();
    const set = (x, value) => { save({ makeup: settings.makeup.map((m) => (m.id === x.id ? { ...m, done: value } : m)) }); setTimeout(() => { if (!closed) draw(); }, 320); };
    const line = (x, i) => h('li', {}, h('label', {}, tickBox(Boolean(x.done), label(x, i), (on) => set(x, on ? todayKey : '')),
      h('span', { class: 'menu-text' }, h('strong', {}, label(x, i)), x.done && h('span', { class: 'muted' }, `Rattrapé le ${date(Date.parse(`${x.done}T12:00Z`), { day: 'numeric', month: 'long', year: 'numeric' })}`))),
    h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Retirer ce jour', onclick: () => undoable('Jour retiré.', ['makeup'], () => { save({ makeup: settings.makeup.filter((m) => m.id !== x.id) }); draw(); }, draw) }, icon('close')));
    const out = h('span', { class: 'num count' }, String(amount));
    const change = (by) => { amount = Math.min(30, Math.max(1, amount + by)); out.textContent = amount; };

    root.replaceChildren(head('Jours à rattraper', '#/prieres/ramadan'), h('div', { class: 'narrow parts' },
      part(due.length ? `${due.length} jour${due.length > 1 ? 's' : ''} à jeûner` : 'Rien à rattraper', due.length ? 'Coche un jour quand tu l’as jeûné.' : null,
        due.length > 0 && h('ul', { class: 'menu checks' }, due.map(line))),
      part('Ajouter des jours', null, h('div', { class: 'card stack' },
        h('div', { class: 'setting' }, h('span', {}, 'Nombre de jours'), h('span', { class: 'stepper' },
          h('button', { type: 'button', class: 'icon-btn round', 'aria-label': '−', onclick: () => change(-1) }, '−'), out,
          h('button', { type: 'button', class: 'icon-btn round', 'aria-label': '+', onclick: () => change(1) }, '+'))),
        h('button', { type: 'button', class: 'btn primary', onclick: () => add(Array.from({ length: amount }, (_, i) => ({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${i}`, done: '' }))) }, 'Ajouter'),
        [...new Set(forgotten.map((x) => x.year))].map((year) => { const days = forgotten.filter((x) => x.year === year); return h('button', { type: 'button', class: 'btn', onclick: () => add(days) }, `Jours non cochés du Ramadan ${year} : ${days.length}`); }))),
      done.length > 0 && part('Déjà rattrapés', null, h('ul', { class: 'menu checks' }, done.map(line)))));
  };
  draw();
  return () => { closed = true; };
}

/* ---------- Suivi des prières ---------- */

function trackerPage(root, shown = 14) {
  const today = noon();
  const keyOf = (ms) => new Date(ms).toISOString().slice(0, 10);
  const days = Array.from({ length: shown }, (_, i) => today - i * 864e5);
  const summary = h('p', { class: 'muted', role: 'status' });
  const count = () => { summary.textContent = t(`${days.slice(0, 7).reduce((n, ms) => n + (settings.tracker[keyOf(ms)] || []).length, 0)} prières cochées sur les 7 derniers jours`); };
  const cell = (ms, p) => {
    const key = keyOf(ms);
    const isDone = () => isTicked(key, p.id);
    const button = h('button', {
      type: 'button', 'aria-label': `${p.fr} ${key}`,
      onclick: () => {
        toggleTick(key, p.id);
        show();
        count();
      },
    }, icon('check'));
    const show = () => { button.classList.toggle('done', isDone()); button.setAttribute('aria-pressed', String(isDone())); };
    show();
    return h('td', {}, button);
  };
  count();
  const refresh = () => { if (summary.isConnected) trackerPage(root, shown); };
  window.addEventListener('tracker-changed', refresh, { once: true });
  root.replaceChildren(head('Suivi des prières'), h('div', { class: 'two-cols' },
    part('Mes prières', null, h('div', { class: 'card stack' }, summary,
      h('table', { class: 'tracker' },
        h('thead', {}, h('tr', {}, h('th', {}), DAILY_PRAYERS.map((p) => h('th', { scope: 'col' }, p.fr)))),
        h('tbody', {}, days.map((ms, i) => h('tr', { class: i === 0 ? 'now' : null }, h('th', { scope: 'row' }, i === 0 ? 'Aujourd’hui' : date(ms, { weekday: 'short', day: 'numeric' })), DAILY_PRAYERS.map((p) => cell(ms, p)))))),
      shown < 365 && h('button', { type: 'button', class: 'btn quiet', onclick: () => { const y = scrollY; trackerPage(root, shown + 28); scrollTo(0, y); } }, 'Voir les jours précédents'))),
    part('Prières à rattraper', null, h('div', { class: 'card stack' },
      DAILY_PRAYERS.map((p) => counterRow(p.fr, settings.qada[p.id] || 0, (v) => save({ qada: { ...settings.qada, [p.id]: v } }))),
      h('p', { class: 'muted note' }, 'Ces informations restent sur ton appareil.')))));
  return () => window.removeEventListener('tracker-changed', refresh);
}

/* ---------- Zakat ---------- */

const RATE_MS = 6 * 3600e3; // au-delà, on redemande le cours

function zakatPage(root) {
  const v = settings.zakat;
  const currency = () => settings.zakat.currency || (LANG === 'tr' ? 'TRY' : 'EUR');
  const auto = () => settings.zakat.auto !== false;
  const money = (n) => n.toLocaleString(LOCALE, { style: 'currency', currency: currency() });
  const result = h('div', { class: 'card stack', role: 'status' });
  const draw = () => {
    const { net, nisab, due } = zakat(settings.zakat);
    result.replaceChildren(
      h('p', { class: 'muted' }, 'Zakat à verser'), h('p', { class: 'big num' }, money(due)),
      h('p', {}, !nisab ? 'Indique le prix du gramme pour calculer le nisab.' : due ? 'Ton épargne nette atteint le nisab.' : 'Ton épargne nette est sous le nisab : pas de zakat due.'),
      h('p', { class: 'muted num' }, `Épargne nette : ${money(net)}`), nisab > 0 ? h('p', { class: 'muted num' }, `Nisab : ${money(nisab)}`) : '');
  };
  const set = (patch) => { save({ zakat: { ...settings.zakat, ...patch } }); draw(); };
  const input = (key) => h('input', { type: 'number', class: 'field short', min: 0, step: 'any', inputmode: 'decimal', value: v[key] ?? '', oninput: (e) => set({ [key]: e.target.value }) });
  const field = (key, label, control = input(key)) => h('label', { class: 'setting' }, h('span', {}, label), control);
  const choice = (key, options, value, onchange) => {
    const select = h('select', { class: 'field short', onchange: (e) => onchange(e.target.value) }, options.map(([id, name]) => h('option', { value: id }, name)));
    select.value = value;
    return select;
  };

  const prices = { goldPrice: input('goldPrice'), silverPrice: input('silverPrice') };
  const status = h('p', { class: 'muted note', role: 'status' });
  const say = (text) => { status.textContent = t(text); };
  const known = () => { const { rate } = settings.zakat; return rate?.currency === currency() ? rate : null; };
  const sayDate = () => say(`Cours du ${date(Date.parse(known().date), { day: 'numeric', month: 'long', year: 'numeric' })}`);
  const showPrices = () => {
    for (const [key, el] of Object.entries(prices)) { el.disabled = auto(); el.value = settings.zakat[key] ?? ''; }
  };
  const follow = async (force = false) => {
    showPrices();
    if (!auto()) { say(''); return; }
    if (!force && known() && Date.now() - known().at < RATE_MS) { sayDate(); return; }
    const asked = currency();
    say('Mise à jour du cours…');
    try {
      const { gold, silver, date: day } = await metalPrices(asked);
      if (!auto() || asked !== currency()) return;
      set({ goldPrice: gold.toFixed(2), silverPrice: silver.toFixed(3), rate: { currency: asked, date: day, at: Date.now() } });
      showPrices();
      sayDate();
    } catch {
      if (!auto() || asked !== currency()) return;
      say(known() ? 'Cours du jour indisponible : le dernier cours connu est gardé.' : 'Cours du jour indisponible. Vérifie la connexion ou saisis le prix toi-même.');
    }
  };

  root.replaceChildren(head('Zakat'), h('div', { class: 'two-cols' },
    h('div', { class: 'parts' }, part('Ce que je possède', null, h('div', { class: 'card stack' },
      field('currency', 'Monnaie', choice('currency', CURRENCIES.map((c) => [c, c]), currency(), (c) => { set({ currency: c, goldPrice: '', silverPrice: '', rate: null }); follow(); })),
      field('cash', 'Argent (comptes et espèces)'), field('gold', 'Or, en grammes'),
      field('karat', 'Titre de ton or', choice('karat', KARATS.map((k) => [k, `${k} carats`]), v.karat || 24, (karat) => set({ karat: Number(karat) }))),
      field('silver', 'Argent métal, en grammes'),
      field('stock', 'Marchandises et placements'), field('owed', 'Argent que l’on te doit'), field('debts', 'Dettes à payer'))), part('Nisab', 'Le seuil à partir duquel la zakat est due.', h('div', { class: 'card stack' },
      segmented('Nisab', [['gold', 'Or (85 g)'], ['silver', 'Argent (595 g)']], v.basis || 'gold', (basis) => set({ basis })),
      h('label', { class: 'setting switch' }, h('span', {}, 'Cours automatique', h('small', { class: 'muted' }, 'Prix du jour, mis à jour quand tu ouvres cette page')),
        h('input', { type: 'checkbox', role: 'switch', checked: auto(), onchange: (e) => { set({ auto: e.target.checked }); follow(true); } })),
      field('goldPrice', 'Gramme d’or pur (24 carats)', prices.goldPrice), field('silverPrice', 'Gramme d’argent pur', prices.silverPrice), status))),
    h('div', { class: 'stack' }, result, hawlSection(),
      h('p', { class: 'muted note' }, 'Calcul : 2,5 % de l’épargne nette, si elle est restée au-dessus du nisab pendant une année lunaire. Les avis diffèrent sur les bijoux portés, les dettes et les placements : demande conseil à une personne de science.'),
      h('p', { class: 'muted note' }, 'Tes montants restent sur cet appareil : seul le cours du jour est téléchargé. C’est un cours indicatif, qui peut différer du prix pratiqué dans ton pays.'))));
  draw();
  follow();
}

/* ---------- Tasbih libre ---------- */

const PHRASES = ['سُبْحَانَ اللَّهِ', 'الْحَمْدُ لِلَّهِ', 'اللَّهُ أَكْبَرُ', 'لَا إِلَهَ إِلَّا اللَّهُ', 'أَسْتَغْفِرُ اللَّهَ', 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ'];

export function renderTasbih(root) {
  const s = () => settings.tasbih;
  const count = h('span', { class: 'num' });
  const total = h('p', { class: 'muted num' });
  const phrase = h('span', { class: 'ar', lang: 'ar', dir: 'rtl' });
  const button = h('button', { type: 'button', class: 'tasbih', onclick: () => {
    const next = s().count + 1;
    save({ tasbih: { ...s(), count: next, total: s().total + 1 } });
    if (s().target && next % s().target === 0) navigator.vibrate?.([80, 60, 80]);
    draw();
  } }, phrase, count);
  const draw = () => {
    phrase.textContent = PHRASES[s().phrase];
    const { count: n, target } = s();
    const rounds = target ? Math.floor(n / target) : 0;
    count.textContent = target ? `${n && n % target === 0 ? target : n % target} / ${target}` : String(n);
    button.style.setProperty('--done', `${s().target ? ((s().count % s().target || (s().count ? s().target : 0)) / s().target) * 100 : 0}%`);
    total.textContent = [rounds > 0 && t(`Séries terminées : ${rounds}`), t(`Total : ${s().total}`)].filter(Boolean).join(' · ');
  };
  // Les formules, à toucher directement ; celle en cours est amenée au milieu.
  const phrases = h('div', { class: 'chips phrases', role: 'radiogroup', 'aria-label': 'Formule' });
  const drawPhrases = () => {
    phrases.replaceChildren(...PHRASES.map((p, i) => h('button', {
      type: 'button', class: 'chip ar', role: 'radio', lang: 'ar', 'aria-checked': String(i === s().phrase), 'aria-pressed': String(i === s().phrase),
      onclick: () => { if (i === s().phrase) return; save({ tasbih: { ...s(), phrase: i, count: 0 } }); draw(); drawPhrases(); },
    }, p)));
    const on = phrases.children[s().phrase];
    phrases.scrollLeft = on.offsetLeft - (phrases.clientWidth - on.offsetWidth) / 2;
  };
  root.replaceChildren(head('Tasbih', '#/adhkar'), phrases, h('div', { class: 'narrow stack center' },
    segmented('Objectif', [[33, '33'], [99, '99'], [100, '100'], [0, 'Libre']], s().target, (target) => { save({ tasbih: { ...s(), target, count: 0 } }); draw(); }),
    button, total,
    h('button', { type: 'button', class: 'btn quiet', onclick: () => undoable('Compteur remis à zéro.', ['tasbih'], () => { save({ tasbih: { ...s(), count: 0 } }); draw(); }, draw) }, 'Remettre à zéro')));
  draw();
  drawPhrases();
}

/* ---------- Accès depuis Prières ---------- */

const TOOLS = {
  qibla: ['Qibla', kaabaIcon, qiblaPage],
  calendrier: ['Calendrier hégirien', 'calendar', calendarPage],
  ramadan: ['Ramadan', 'moon', ramadanPage],
  suivi: ['Suivi des prières', 'check', trackerPage],
  zakat: ['Zakat', 'coins', zakatPage],
  rattraper: ['Jours à rattraper', 'check', makeupPage],
  hadith: ['Hadith du jour', 'book', hadithPage],
};
const HIDDEN = ['rattraper']; // ouverte depuis Ramadan
export const isTool = (id) => id in TOOLS;
export const renderTool = (root, id) => TOOLS[id][2](root);
export const prayerTools = () => h('div', { class: 'tiles' }, Object.entries(TOOLS).filter(([id]) => !HIDDEN.includes(id)).map(([id, [name, symbol]]) =>
  h('a', id === 'hadith' && !isHadithRead() ? { class: 'tile unread', href: `#/prieres/${id}`, 'aria-label': 'Hadith du jour, pas encore lu' } : { class: 'tile', href: `#/prieres/${id}` }, typeof symbol === 'string' ? icon(symbol) : symbol(), h('span', {}, h('strong', {}, name)))));

