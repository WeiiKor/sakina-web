// Pages rattachées aux Prières (qibla, calendrier, Ramadan, suivi, zakat) et aux Adhkar (tasbih).

import { h, svg, icon, segmented, toast } from './ui.js';
import { settings, save } from './store.js';
import { LANG, LOCALE, t } from './i18n.js';
import { DAILY_PRAYERS, timesFor, mainTime, aroundNow } from './schedule.js';
import { clock } from './prayer-times.js';
import { locate, withCity, distanceKm } from './mosques.js';
import { hawlSection } from './hawl.js';
import { CURRENCIES, KARATS, metalPrices } from './metals.js';
import { hijri, eventOn, fastingDay, hijriMonth, upcomingEvents, ramadan, qibla, KAABA, zakat } from './calendar.js';

const head = (title, back = '#/prieres') => h('header', { class: 'page-head sub' },
  h('a', { class: 'icon-btn', href: back, 'aria-label': 'Retour' }, icon('back')), h('h1', {}, title));

const noon = () => { const d = new Date(); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), 12); };
const date = (ms, options) => new Intl.DateTimeFormat(LOCALE, { timeZone: 'UTC', ...options }).format(ms);
const hijriDate = (ms, options) => date(ms, { calendar: 'islamic-umalqura', ...options });
const civil = (ms) => { const d = new Date(ms); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() }; };
const needPlace = () => h('p', { class: 'state' }, 'Choisis d’abord ta ville dans Horaires.');

/* ---------- Qibla ---------- */

function qiblaPage(root) {
  let place = settings.place;
  let turn = 0;
  let aligned = false;
  let events = null;
  const dial = svg('g', {});
  const status = h('p', { class: 'qibla-status', role: 'status' });

  const onOrientation = (e) => {
    const heading = e.webkitCompassHeading ?? (e.absolute && e.alpha != null ? 360 - e.alpha : null);
    if (heading == null) return;
    const target = -heading;
    turn += ((target - turn) % 360 + 540) % 360 - 180; // toujours par le côté le plus court
    dial.style.transform = `rotate(${turn}deg)`;
    const gap = ((qibla(place) - heading) % 360 + 540) % 360 - 180;
    const now = Math.abs(gap) < 4;
    if (now && !aligned) navigator.vibrate?.(80);
    aligned = now;
    root.querySelector('.compass')?.classList.toggle('aligned', now);
    status.textContent = t(now ? 'Tu es face à la qibla.' : gap > 0 ? 'Tourne vers la droite.' : 'Tourne vers la gauche.');
  };

  const enable = async () => {
    try {
      if (typeof DeviceOrientationEvent?.requestPermission === 'function' && await DeviceOrientationEvent.requestPermission() !== 'granted') {
        toast('Accès à la boussole refusé.');
        return;
      }
    } catch { toast('Accès à la boussole refusé.'); return; }
    events = 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation';
    addEventListener(events, onOrientation);
    setTimeout(() => { if (!status.textContent) status.textContent = t('Pas de boussole sur cet appareil. Sers-toi de l’angle indiqué.'); }, 1500);
  };

  const draw = () => {
    if (!place) { root.replaceChildren(head('Qibla'), needPlace()); return; }
    const angle = qibla(place);
    const label = (text, a) => { const el = svg('text', { x: 0, y: -108, transform: `rotate(${a})`, class: a ? 'cardinal' : 'cardinal north' }); el.textContent = text; return el; };
    dial.replaceChildren(
      svg('circle', { r: 128, class: 'dial' }),
      ...Array.from({ length: 72 }, (_, i) => svg('line', { y1: -128, y2: i % 9 ? -122 : -116, transform: `rotate(${i * 5})`, class: 'tick' })),
      label('N', 0), label('E', 90), label('S', 180), label(LANG === 'fr' ? 'O' : t('O (ouest)'), 270),
      svg('g', { transform: `rotate(${angle})`, class: 'needle' },
        svg('path', { d: 'M0 -96 L11 0 L0 -12 L-11 0 Z' }), svg('rect', { x: -11, y: -150, width: 22, height: 22, rx: 3 })));
    root.replaceChildren(head('Qibla'), h('div', { class: 'narrow stack center' },
      svg('svg', { viewBox: '-160 -160 320 320', class: 'compass', role: 'img', 'aria-label': t('Direction de la qibla') }, svg('path', { d: 'M0 -158 l7 -1 l-7 12 l-7 -12z', class: 'top-mark' }), dial),
      status,
      h('p', { class: 'big num' }, `${Math.round(angle)}°`),
      h('p', { class: 'muted' }, 'depuis le nord, dans le sens des aiguilles d’une montre'),
      h('p', { class: 'muted' }, `${Math.round(distanceKm(place, KAABA)).toLocaleString(LOCALE)} km de La Mecque, depuis ${place.name}`),
      h('div', { class: 'row wrap' },
        h('button', { type: 'button', class: 'btn primary', onclick: enable }, 'Activer la boussole'),
        h('button', { type: 'button', class: 'btn', onclick: async () => { try { place = await withCity(await locate(30000)); draw(); } catch (e) { toast(e.message); } } }, icon('pin'), 'Ma position')),
      h('p', { class: 'muted note' }, 'Pose le téléphone à plat, loin du métal et des aimants. En cas de doute, fais un « 8 » avec l’appareil pour recalibrer la boussole.')));
  };
  draw();
  return () => { if (events) removeEventListener(events, onOrientation); };
}

/* ---------- Calendrier hégirien ---------- */

function calendarPage(root) {
  let offset = 0;
  const today = noon();
  const weekdays = Array.from({ length: 7 }, (_, i) => date(Date.UTC(2024, 0, 1 + i, 12), { weekday: 'short' }));
  const draw = () => {
    const days = hijriMonth(today, offset);
    const lead = (new Date(days[0].ms).getUTCDay() + 6) % 7;
    root.replaceChildren(head('Calendrier hégirien'), h('div', { class: 'two-cols' },
      h('div', { class: 'card' },
        h('div', { class: 'day-nav' },
          h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Mois précédent', onclick: () => { offset--; draw(); } }, icon('back')),
          h('button', { type: 'button', class: 'day', onclick: () => { offset = 0; draw(); } },
            h('strong', {}, hijriDate(days[0].ms, { month: 'long', year: 'numeric' })),
            h('span', { class: 'muted' }, `${date(days[0].ms, { day: 'numeric', month: 'short' })} – ${date(days.at(-1).ms, { day: 'numeric', month: 'short', year: 'numeric' })}`)),
          h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Mois suivant', onclick: () => { offset++; draw(); } }, icon('next'))),
        h('div', { class: 'month' },
          weekdays.map((w) => h('span', { class: 'weekday' }, w)),
          Array.from({ length: lead }, () => h('span')),
          days.map(({ ms, h: x }) => h('span', { class: ['cell', ms === today && 'today', fastingDay(x) && 'fast', eventOn(x) && 'event'].filter(Boolean).join(' '), title: eventOn(x)?.name },
            h('b', { class: 'num' }, String(x.d)), h('small', { class: 'num' }, date(ms, { day: 'numeric' }))))),
        h('p', { class: 'muted note legend-line' }, h('span', { class: 'key-fast' }), 'Jeûne recommandé', h('span', { class: 'key-event' }), 'Date importante')),
      h('div', { class: 'card' }, h('h2', {}, 'À venir'),
        h('ul', { class: 'plain-list' }, upcomingEvents(today).map((e) => h('li', {},
          h('span', {}, h('strong', {}, e.name), h('small', { class: 'muted' }, date(e.ms, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))),
          h('span', { class: 'muted num' }, `J−${Math.round((e.ms - today) / 864e5)}`)))),
        h('p', { class: 'muted note' }, 'Calendrier calculé (Umm al-Qura). Selon l’observation de la lune dans ton pays, les dates peuvent changer d’un jour. Lundi et jeudi sont aussi des jours de jeûne recommandés.'))));
  };
  draw();
}

/* ---------- Ramadan ---------- */

const counterRow = (label, value, onchange) => {
  const out = h('span', { class: 'num count' }, String(value));
  const set = (v) => { value = Math.max(0, v); out.textContent = value; onchange(value); };
  return h('div', { class: 'setting' }, h('span', {}, label), h('span', { class: 'stepper' },
    h('button', { type: 'button', class: 'icon-btn', 'aria-label': '−', onclick: () => set(value - 1) }, '−'), out,
    h('button', { type: 'button', class: 'icon-btn', 'aria-label': '+', onclick: () => set(value + 1) }, '+')));
};

function ramadanPage(root) {
  if (!settings.place) { root.replaceChildren(head('Ramadan'), needPlace()); return undefined; }
  const today = noon();
  const days = ramadan(today);
  const now = days.some((d) => d.ms === today);
  const { tz } = settings.place;
  const left = h('p', { class: 'big num' });
  const what = h('p', { class: 'muted' });
  const tick = () => {
    if (!now) { left.textContent = String(Math.round((days[0].ms - today) / 864e5)); what.textContent = t('jours avant le Ramadan'); return; }
    const next = aroundNow().find((p) => p.at > Date.now() && ['fajr', 'maghrib'].includes(p.id));
    const min = Math.ceil((next.at - Date.now()) / 60e3);
    left.textContent = `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`;
    what.textContent = t(next.id === 'maghrib' ? 'avant l’iftar' : 'avant le début du jeûne');
  };
  tick();
  const timer = setInterval(tick, 15000);
  const year = days[0].h.y;
  const fasted = new Set(settings.fasted[year] || []);

  root.replaceChildren(head('Ramadan'), h('div', { class: 'two-cols' },
    h('div', { class: 'stack' },
      h('div', { class: 'card center' }, left, what, h('p', { class: 'muted' }, `${date(days[0].ms, { day: 'numeric', month: 'long' })} – ${date(days.at(-1).ms, { day: 'numeric', month: 'long', year: 'numeric' })}`)),
      h('div', { class: 'card' }, counterRow('Jours à rattraper', settings.qada.fast || 0, (v) => save({ qada: { ...settings.qada, fast: v } }))),
      h('p', { class: 'muted note' }, 'Le jeûne commence au Fajr et se termine au Maghrib. Les heures suivent ta source d’horaires et le début du mois dépend de l’annonce dans ton pays.')),
    h('table', { class: 'times ramadan' },
      h('thead', {}, h('tr', {}, h('th', {}, 'Jour'), h('th', {}, 'Début'), h('th', {}, 'Iftar'), h('th', {}, 'Jeûné'))),
      h('tbody', {}, days.map(({ ms, h: x }) => {
        const times = timesFor(civil(ms));
        return h('tr', { class: ms === today ? 'next' : null },
          h('th', { scope: 'row' }, h('span', { class: 'num' }, String(x.d)), h('small', { class: 'muted' }, date(ms, { weekday: 'short', day: 'numeric', month: 'short' }))),
          h('td', { class: 'num' }, clock(mainTime(times, 'fajr'), tz)), h('td', { class: 'num' }, clock(mainTime(times, 'maghrib'), tz)),
          h('td', {}, h('input', {
            type: 'checkbox', checked: fasted.has(x.d), disabled: ms > today, 'aria-label': `Jeûné ${x.d}`,
            onchange: (e) => { if (e.target.checked) fasted.add(x.d); else fasted.delete(x.d); save({ fasted: { ...settings.fasted, [year]: [...fasted] } }); },
          })));
      })))));
  return () => clearInterval(timer);
}

/* ---------- Suivi des prières ---------- */

function trackerPage(root) {
  const today = noon();
  const keyOf = (ms) => new Date(ms).toISOString().slice(0, 10);
  const draw = () => {
    const cell = (ms, p) => {
      const key = keyOf(ms);
      const done = (settings.tracker[key] || []).includes(p.id);
      return h('td', {}, h('button', {
        type: 'button', class: done ? 'done' : '', 'aria-pressed': String(done), 'aria-label': `${p.fr} ${key}`,
        onclick: () => {
          const list = settings.tracker[key] || [];
          save({ tracker: { ...settings.tracker, [key]: done ? list.filter((x) => x !== p.id) : [...list, p.id] } });
          draw();
        },
      }, done && icon('check')));
    };
    const days = Array.from({ length: 14 }, (_, i) => today - i * 864e5);
    const total = days.slice(0, 7).reduce((n, ms) => n + (settings.tracker[keyOf(ms)] || []).length, 0);
    root.replaceChildren(head('Suivi des prières'), h('div', { class: 'two-cols' },
      h('div', { class: 'card' },
        h('p', { class: 'muted' }, `${total} prières cochées sur les 7 derniers jours`),
        h('table', { class: 'tracker' },
          h('thead', {}, h('tr', {}, h('th', {}), DAILY_PRAYERS.map((p) => h('th', { scope: 'col' }, p.fr)))),
          h('tbody', {}, days.map((ms, i) => h('tr', {}, h('th', { scope: 'row' }, i === 0 ? 'Aujourd’hui' : date(ms, { weekday: 'short', day: 'numeric' })), DAILY_PRAYERS.map((p) => cell(ms, p))))))),
      h('div', { class: 'card stack' }, h('h2', {}, 'Prières à rattraper'),
        DAILY_PRAYERS.map((p) => counterRow(p.fr, settings.qada[p.id] || 0, (v) => save({ qada: { ...settings.qada, [p.id]: v } }))),
        h('p', { class: 'muted note' }, 'Ces informations restent sur ton appareil.'))));
  };
  draw();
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
    h('div', { class: 'card stack' },
      field('currency', 'Monnaie', choice('currency', CURRENCIES.map((c) => [c, c]), currency(), (c) => { set({ currency: c, goldPrice: '', silverPrice: '', rate: null }); follow(); })),
      field('cash', 'Argent (comptes et espèces)'), field('gold', 'Or, en grammes'),
      field('karat', 'Titre de ton or', choice('karat', KARATS.map((k) => [k, `${k} carats`]), v.karat || 24, (karat) => set({ karat: Number(karat) }))),
      field('silver', 'Argent métal, en grammes'),
      field('stock', 'Marchandises et placements'), field('owed', 'Argent que l’on te doit'), field('debts', 'Dettes à payer'),
      h('h2', {}, 'Nisab'),
      segmented('Nisab', [['gold', 'Or (85 g)'], ['silver', 'Argent (595 g)']], v.basis || 'gold', (basis) => set({ basis })),
      h('label', { class: 'setting switch' }, h('span', {}, 'Cours automatique', h('small', { class: 'muted' }, 'Prix du jour, mis à jour quand tu ouvres cette page')),
        h('input', { type: 'checkbox', role: 'switch', checked: auto(), onchange: (e) => { set({ auto: e.target.checked }); follow(true); } })),
      field('goldPrice', 'Gramme d’or pur (24 carats)', prices.goldPrice), field('silverPrice', 'Gramme d’argent pur', prices.silverPrice), status),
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
    count.textContent = s().target ? `${s().count} / ${s().target}` : String(s().count);
    button.style.setProperty('--done', `${s().target ? ((s().count % s().target || (s().count ? s().target : 0)) / s().target) * 100 : 0}%`);
    total.textContent = t(`Total : ${s().total}`);
  };
  const select = h('select', { class: 'field', 'aria-label': 'Formule', onchange: (e) => { save({ tasbih: { ...s(), phrase: Number(e.target.value), count: 0 } }); draw(); } },
    PHRASES.map((p, i) => h('option', { value: i }, p)));
  select.value = s().phrase;
  root.replaceChildren(head('Tasbih', '#/adhkar'), h('div', { class: 'narrow stack center' }, select,
    segmented('Objectif', [[33, '33'], [99, '99'], [100, '100'], [0, 'Libre']], s().target, (target) => { save({ tasbih: { ...s(), target, count: 0 } }); draw(); }),
    button, total,
    h('button', { type: 'button', class: 'btn quiet', onclick: () => { save({ tasbih: { ...s(), count: 0 } }); draw(); } }, 'Remettre à zéro')));
  draw();
}

/* ---------- Accès depuis Prières ---------- */

const TOOLS = {
  qibla: ['Qibla', 'compass', qiblaPage],
  calendrier: ['Calendrier hégirien', 'calendar', calendarPage],
  ramadan: ['Ramadan', 'moon', ramadanPage],
  suivi: ['Suivi des prières', 'check', trackerPage],
  zakat: ['Zakat', 'coins', zakatPage],
};
export const isTool = (id) => id in TOOLS;
export const renderTool = (root, id) => TOOLS[id][2](root);
export const prayerTools = () => h('div', { class: 'tiles' }, Object.entries(TOOLS).map(([id, [name, symbol]]) =>
  h('a', { class: 'tile', href: `#/prieres/${id}` }, icon(symbol), h('span', {}, h('strong', {}, name)))));

