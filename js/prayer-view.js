import { h, ar, icon, segmented, openPanel, closePanel, loading, failure, toast, mainHead, part } from './ui.js';
import { settings, save } from './store.js';
import { LANG, LOCALE, t } from './i18n.js';
import { isTool, renderTool, prayerTools } from './tools-view.js';
import { languageList } from './settings-view.js';
import {
  PRAYERS, METHODS, dateIn, addDays, clock,
} from './prayer-times.js';
import { DAILY_PRAYERS, today, timesFor, lastThirdOf, nextPrayer } from './schedule.js';
import { bellButton } from './alerts-view.js';
import { zakatCard } from './hawl.js';
import { isTicked, toggleTick } from './progress.js';
import { skyCard } from './sky.js';
import { hijriText } from './calendar.js';
import { locate, withCity, UNNAMED, searchCity, nearbyMosques } from './mosques.js';

const STALE_DAYS = 21;

const asUTC = ({ y, m, d }) => Date.UTC(y, m - 1, d, 12);
const formatDate = (date, locale, options) => new Intl.DateTimeFormat(locale, { timeZone: 'UTC', ...options }).format(asUTC(date));

function countdown(ms) {
  const minutes = Math.ceil(ms / 60e3);
  const hours = Math.floor(minutes / 60);
  return hours ? `dans ${hours} h ${String(minutes % 60).padStart(2, '0')}` : `dans ${minutes} min`;
}

/** Case d'une prière déjà entrée : la même que dans « Suivi des prières », les widgets et la montre. */
function tickButton({ y, m, d }, prayer) {
  const key = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const button = h('button', { type: 'button', class: 'tick-btn', onclick: () => { toggleTick(key, prayer.id); show(); } }, h('i', {}, icon('check')));
  const show = () => {
    const on = isTicked(key, prayer.id);
    button.classList.toggle('done', on);
    button.setAttribute('aria-pressed', String(on));
    button.setAttribute('aria-label', t(`${prayer.fr} : prière faite`));
  };
  show();
  return button;
}

/* ---------- Choix du lieu ---------- */

export function placePicker(onpick) {
  const results = h('ul', { class: 'pick-list' });
  const status = h('p', { class: 'muted', role: 'status' });
  const pick = (place) => { save({ place }); onpick(); };

  return h('div', { class: 'stack' },
    h('button', {
      type: 'button', class: 'btn primary',
      onclick: async (e) => {
        const button = e.currentTarget;
        button.disabled = true;
        status.textContent = t('Recherche de ta position…');
        try { pick(await withCity(await locate())); } catch (error) { status.textContent = t(error.message); button.disabled = false; }
      },
    }, icon('pin'), 'Utiliser ma position'),
    h('form', {
      class: 'row',
      onsubmit: async (e) => {
        e.preventDefault();
        const name = e.currentTarget.elements.city.value.trim();
        if (!name) return;
        status.textContent = t('Recherche…');
        results.replaceChildren();
        try {
          const cities = await searchCity(name);
          status.textContent = cities.length ? '' : t( `Aucune ville trouvée pour « ${name} ».`);
          results.replaceChildren(...cities.map(({ detail, ...place }) => h('li', {},
            h('button', { type: 'button', onclick: () => pick(place) }, h('strong', {}, place.name), h('span', { class: 'muted' }, detail)))));
        } catch { status.textContent = t('Recherche impossible sans connexion.'); }
      },
    },
    h('input', { name: 'city', type: 'search', class: 'field', placeholder: 'Ou chercher une ville', 'aria-label': 'Ville', autocomplete: 'off' }),
    h('button', { class: 'btn' }, 'Chercher')),
    status, results);
}

/* ---------- Réglages du calcul ---------- */

const labelled = (text, control, hint) => h('label', { class: 'setting' }, h('span', {}, text, hint && h('small', { class: 'muted' }, hint)), control);

export function openMethod(refresh) {
  const angle = (key, text) => labelled(text, h('input', {
    type: 'number', class: 'field short', min: 8, max: 22, step: 0.5, inputmode: 'decimal', value: settings.custom[key],
    onchange: (e) => {
      const v = Number(e.target.value);
      if (v >= 8 && v <= 22) { save({ custom: { ...settings.custom, [key]: v } }); refresh(); } else e.target.value = settings.custom[key];
    },
  }));
  const custom = h('div', { class: 'stack', hidden: settings.method !== 'custom' },
    h('p', { class: 'muted' }, 'L’angle mesure la position du soleil sous l’horizon. Plus il est grand, plus le Fajr est tôt et l’Isha tard.'),
    angle('fajr', 'Aurore (Fajr), en degrés'), angle('isha', 'Fin du crépuscule (Isha), en degrés'));

  const describe = (m) => m.fajr ? `${m.name} · ${m.fajr}° / ${m.ishaMin ? `${m.ishaMin} min` : `${m.isha}°`}` : m.name;
  const method = h('select', {
    class: 'field', 'aria-label': 'Méthode de calcul',
    onchange: (e) => { save({ method: e.target.value }); custom.hidden = e.target.value !== 'custom'; refresh(); },
  }, Object.entries(METHODS).map(([id, m]) => h('option', { value: id }, describe(m))));
  method.value = settings.method;

  const highLat = h('select', { class: 'field', 'aria-label': 'Nuits courtes', onchange: (e) => { save({ highLat: e.target.value }); refresh(); } },
    [['angle', 'Selon l’angle (conseillé)'], ['middle', 'Moitié de la nuit'], ['seventh', 'Septième de la nuit'], ['none', 'Aucun ajustement']]
      .map(([v, t]) => h('option', { value: v }, t)));
  highLat.value = settings.highLat;

  openPanel('Méthode de calcul',
    h('section', { class: 'stack' }, h('h3', {}, 'Aurore et crépuscule'), method, custom),
    h('section', { class: 'stack' }, h('h3', {}, 'Asr'),
      segmented('Asr', [[1, 'Majorité des écoles'], [2, 'Hanafite']], settings.asr, (asr) => { save({ asr }); refresh(); })),
    h('section', { class: 'stack' }, h('h3', {}, 'Nuits courtes'),
      h('p', { class: 'muted' }, 'L’été, loin de l’équateur, le ciel ne devient pas toujours assez sombre pour calculer le Fajr et l’Isha. Ce réglage fixe alors une limite.'), highLat),
    h('section', { class: 'stack' }, h('h3', {}, 'Correction en minutes'),
      PRAYERS.map((p) => labelled(p.fr, h('input', {
        type: 'number', class: 'field short', min: -60, max: 60, step: 1, value: settings.adjust[p.id] || 0,
        onchange: (e) => {
          const v = Math.max(-60, Math.min(60, Math.round(Number(e.target.value)) || 0));
          e.target.value = v;
          save({ adjust: { ...settings.adjust, [p.id]: v } });
          refresh();
        },
      })))));
}

/* ---------- Mosquée ---------- */

export function openMosqueEditor(mosque, refresh) {
  const times = structuredClone(mosque.times || {});
  let jumua = mosque.jumua || '';

  const row = (p) => {
    const entry = () => (times[p.id] ??= { type: '', value: '' });
    const input = h('span', {});
    const draw = () => {
      const { type, value } = entry();
      input.replaceChildren(...(type === 'fixed'
        ? [h('input', { type: 'time', class: 'field short', value, 'aria-label': `Heure de ${p.fr}`, onchange: (e) => { entry().value = e.target.value; } })]
        : type === 'offset'
          ? [h('input', { type: 'number', class: 'field short', min: 0, max: 120, value, 'aria-label': `Minutes après ${p.fr}`, onchange: (e) => { entry().value = Math.max(0, Math.min(120, Number(e.target.value) || 0)); } })]
          : []));
    };
    const type = h('select', {
      class: 'field', 'aria-label': `Type d’horaire pour ${p.fr}`,
      onchange: (e) => { times[p.id] = { type: e.target.value, value: e.target.value === 'offset' ? 10 : '' }; draw(); },
    }, h('option', { value: '' }, 'Non renseigné'), h('option', { value: 'fixed' }, 'Heure fixe'), h('option', { value: 'offset' }, 'Après le calcul'));
    type.value = entry().type;
    draw();
    return h('div', { class: 'mosque-row' }, h('strong', {}, p.fr), type, input);
  };

  const rows = h('div', { class: 'stack' }, DAILY_PRAYERS.map(row));

  openPanel(mosque.name,
    h('p', { class: 'muted' }, 'Les mosquées ne publient pas leurs horaires en accès libre : l’app ne peut pas les charger toute seule. Regarde-les, puis saisis-les ici une fois.'),
    h('a', { class: 'btn', href: `https://www.google.com/search?q=${encodeURIComponent(`horaires prière ${mosque.name} ${mosque.address || ''} mawaqit`)}`, target: '_blank', rel: 'noopener noreferrer' }, 'Chercher les horaires de cette mosquée'),
    h('div', { class: 'quick-fill' },
      h('strong', {}, 'Remplir les cinq d’un coup'),
      h('p', { class: 'muted note' }, 'Un délai après l’heure calculée suit les saisons : rien à ressaisir. À vérifier auprès de ta mosquée.'),
      h('div', { class: 'row wrap' }, [0, 5, 10, 15].map((min) => h('button', {
        type: 'button', class: 'chip',
        onclick: () => { for (const p of DAILY_PRAYERS) times[p.id] = { type: 'offset', value: min }; rows.replaceChildren(...DAILY_PRAYERS.map(row)); },
      }, min ? `+ ${min} min` : 'Heure calculée')))),
    rows,
    h('div', { class: 'mosque-row' }, h('strong', {}, 'Jumu‘a'), h('span', { class: 'muted' }, 'Le vendredi, à la place du Dhuhr'),
      h('input', { type: 'time', class: 'field short', value: jumua, 'aria-label': 'Heure de la Jumu‘a', onchange: (e) => { jumua = e.target.value; } })),
    h('div', { class: 'row' },
      h('button', {
        type: 'button', class: 'btn primary',
        onclick: () => {
          save({ mosque: { ...mosque, times, jumua, updated: Date.now() } });
          closePanel(); refresh(); toast('Horaires de la mosquée enregistrés.');
        },
      }, 'Enregistrer'),
      h('button', { type: 'button', class: 'btn quiet', onclick: () => openMosquePicker(refresh) }, 'Changer de mosquée')));
}

function openMosquePicker(refresh) {
  const list = h('div', {});
  let request = 0;
  const choose = ({ name, address, lat, lon }) => openMosqueEditor({ name, address, lat, lon, times: {}, jumua: '' }, refresh);

  const search = async (km) => {
    const mine = ++request;
    list.replaceChildren(loading('Recherche des mosquées…'));
    try {
      const { list: found, partial } = await nearbyMosques(settings.place, km);
      if (mine !== request) return;
      list.replaceChildren(found.length
        ? h('ul', { class: 'pick-list' }, found.map((m) => h('li', {}, h('button', { type: 'button', onclick: () => choose(m) },
          h('span', {}, h('strong', {}, m.name), m.address && h('span', { class: 'muted' }, m.address)),
          h('span', { class: 'num muted' }, `${m.km.toLocaleString(LOCALE, { maximumFractionDigits: 1 })} km`)))))
        : h('p', { class: 'state' }, 'Aucune mosquée répertoriée dans ce rayon. Élargis la recherche ou ajoute la tienne ci-dessous.'),
      ...(partial ? [h('p', { class: 'muted note' }, 'Le service principal est saturé : cette liste peut être incomplète.')] : []));
    } catch {
      if (mine === request) list.replaceChildren(failure('La recherche n’a pas abouti. Le service est peut-être saturé.', () => search(km)));
    }
  };

  openPanel('Mosquées voisines',
    segmented('Rayon', [[2, '2 km'], [5, '5 km'], [10, '10 km'], [25, '25 km']], 5, search),
    list,
    h('form', {
      class: 'row',
      onsubmit: (e) => { e.preventDefault(); const name = e.currentTarget.elements.mosque.value.trim(); if (name) choose({ name }); },
    }, h('input', { name: 'mosque', class: 'field', placeholder: 'Elle n’est pas listée ? Son nom', 'aria-label': 'Nom de la mosquée', autocomplete: 'off' }), h('button', { class: 'btn' }, 'Ajouter')),
    h('p', { class: 'muted note' }, 'Données © contributeurs OpenStreetMap.'));
  search(5);
}

/* ---------- Écran ---------- */

export function renderPrayer(root, [tool] = []) {
  if (isTool(tool)) return renderTool(root, tool);
  let offset = 0;
  let next = null;
  let shownDay = '';
  let drawn = 0;

  const dayKey = () => JSON.stringify(today());

  const draw = (step = 0) => {
    if (!settings.place) {
      root.replaceChildren(
        mainHead('Horaires'),
        h('div', { class: 'welcome stack' },
          languageList(),
          h('p', {}, 'Les horaires dépendent de l’endroit où tu te trouves. Ta position reste sur cet appareil ; elle ne sert en ligne qu’à trouver le nom de ta ville et les mosquées voisines.'),
          placePicker(() => draw())));
      return;
    }

    const { place, source, mosque } = settings;
    const date = addDays(today(), offset);
    const times = timesFor(date);
    const friday = new Date(asUTC(date)).getUTCDay() === 5;
    const atMosque = source === 'mosque';
    next = nextPrayer();
    shownDay = dayKey();
    drawn = Date.now();

    const sky = skyCard(next,
      h('div', { class: 'sky-text' },
        h('div', {}, h('p', { class: 'sky-name' }, next ? next.fr : '—'), next && h('p', { class: 'countdown' }, countdown(next.at - Date.now()))),
        h('p', { class: 'sky-time num' }, next ? clock(next.at, place.tz) : '—')));

    const rows = PRAYERS.map((p) => {
      const isNext = next && offset === 0 && next.id === p.id && dateIn(next.at, place.tz).d === date.d;
      const fromMosque = atMosque && times.mosque[p.id];
      const jumua = friday && p.id === 'dhuhr' && atMosque && mosque?.jumua;
      return h('tr', { class: [p.info && 'info', isNext && 'next'].filter(Boolean).join(' '), 'aria-current': isNext ? 'time' : null },
        !p.info && h('td', { class: 'tick-col' }, (offset < 0 || times.calc[p.id] <= Date.now()) && offset <= 0 && tickButton(date, p)),
        h('th', { scope: 'row', colspan: p.info ? 2 : null }, h('span', {}, p.fr, jumua && h('small', { class: 'muted' }, 'Jumu‘a à la mosquée')), ar(p.ar, 'muted')),
        h('td', { class: atMosque && !fromMosque ? 'num fallback' : 'num' }, clock(fromMosque || times.calc[p.id], place.tz)),
        h('td', { class: 'bell-cell' }, !p.info && bellButton(p, () => draw())));
    });

    // Le tiers de la nuit qui suit ce jour : moment du tahajjud.
    const third = lastThirdOf(date);
    if (third) rows.push(h('tr', { class: 'info' }, h('th', { scope: 'row', colspan: 2 }, h('span', {}, 'Dernier tiers, tahajjud'), LANG !== 'ar' && ar('الثلث الأخير', 'muted')), h('td', { class: 'num' }, clock(third.from, place.tz)), h('td', { class: 'bell-cell' })));

    const missing = atMosque && DAILY_PRAYERS.some((p) => !times.mosque[p.id]);
    const age = mosque ? Math.floor((Date.now() - mosque.updated) / 864e5) : 0;
    const stale = atMosque && mosque && age > STALE_DAYS && DAILY_PRAYERS.some((p) => mosque.times?.[p.id]?.type === 'fixed');
    const method = METHODS[settings.method];

    root.replaceChildren(
      mainHead('Horaires',
        h('button', { type: 'button', class: 'place', onclick: () => openPanel('Changer de lieu', placePicker(() => { closePanel(); draw(); })) }, icon('pin'), h('span', {}, place.name))),
      zakatCard(),
      h('div', { class: 'prayer-grid' },
        sky,
        h('div', { class: 'stack' },
          segmented('Source des horaires', [['calc', 'Calcul'], ['mosque', 'Mosquée']], source, (v) => { save({ source: v }); draw(); if (v !== 'calc' && !settings.mosque) openMosquePicker(() => draw()); }),
          h('div', { class: 'day-nav' },
            h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Jour précédent', onclick: () => { offset--; draw(-1); } }, icon('back')),
            h('button', { type: 'button', class: 'day', title: 'Revenir à aujourd’hui', onclick: () => { offset = 0; draw(); } },
              h('strong', {}, formatDate(date, LOCALE, { weekday: 'long', day: 'numeric', month: 'long' })),
              h('span', { class: 'muted' }, hijriText(asUTC(date)))),
            h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Jour suivant', onclick: () => { offset++; draw(1); } }, icon('next'))),
          h('table', { class: `times${step ? ` from-${step > 0 ? 'end' : 'start'}` : ''}` },
            h('tbody', {}, rows)),
          missing && h('p', { class: 'muted note' }, mosque ? 'Les heures en clair sont calculées : ta mosquée n’a pas d’horaire renseigné pour elles.' : 'Choisis ta mosquée ci-dessous. En attendant, les heures affichées sont calculées.'),
          stale && h('p', { class: 'warning' }, `Horaires de la mosquée saisis il y a ${age} jours. Vérifie qu’ils sont toujours à jour.`),
          !times.calc.fajr && h('p', { class: 'warning' }, 'À cette latitude et à cette date, certains horaires ne peuvent pas être calculés. Fie-toi à ta mosquée ou choisis un ajustement pour les nuits courtes.'),
          h('div', { class: 'links' },
            !atMosque && h('button', { type: 'button', class: 'link-row', onclick: () => openMethod(() => draw()) },
              h('span', {}, h('span', { class: 'muted' }, 'Méthode de calcul'), h('strong', {}, method.name)), icon('next')),
            atMosque && h('button', { type: 'button', class: 'link-row', onclick: () => (mosque ? openMosqueEditor(mosque, () => draw()) : openMosquePicker(() => draw())) },
              h('span', {}, h('span', { class: 'muted' }, 'Mosquée'), h('strong', {}, mosque ? mosque.name : 'Choisir une mosquée voisine')), icon('next'))))),
      part('Outils', null, prayerTools()));
  };

  // Position enregistrée sans nom (hors ligne, ou depuis la rubrique Mosquées) : on cherche la ville.
  const nameCity = async () => {
    const before = settings.place;
    if (before?.name !== UNNAMED) return;
    const place = await withCity(before);
    if (place.name === UNNAMED || settings.place !== before) return;
    save({ place });
    if (!closed) draw();
  };
  let closed = false;

  draw();
  nameCity();

  const tick = () => {
    if (!settings.place || document.hidden) return;
    if (!next || next.at <= Date.now() || shownDay !== dayKey()) { draw(); return; }
    const el = root.querySelector('.countdown');
    if (el) el.textContent = t(countdown(next.at - Date.now()));
    // Le soleil avance : on redessine le ciel toutes les cinq minutes.
    if (Date.now() - drawn > 3e5 && !document.body.classList.contains('panel-open')) draw();
  };
  const timer = setInterval(tick, 5000);
  const ticks = () => { if (settings.place) draw(); };
  window.addEventListener('tracker-changed', ticks);
  const wake = () => { if (!document.hidden) { draw(); nameCity(); } };
  document.addEventListener('visibilitychange', wake);
  return () => { closed = true; window.removeEventListener('tracker-changed', ticks); clearInterval(timer); document.removeEventListener('visibilitychange', wake); };
}
