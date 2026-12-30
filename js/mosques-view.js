// Rubrique Mosquées : celles des environs, par rayon, avec l'itinéraire dans l'app de navigation choisie.

import { h, icon, segmented, loading, failure, mainHead } from './ui.js';
import { settings, save } from './store.js';
import { LANG, LOCALE, t } from './i18n.js';
import { locate, nearbyMosques, withCity, distanceKm, UNNAMED } from './mosques.js';
import { createMap } from './map.js';
import { ANDROID } from './android.js';
import { placePicker, openMosqueEditor } from './prayer-view.js';

const RADII = [2, 5, 10, 25, 50];

const NAV_APPS = {
  apple: { name: 'Plans', url: (lat, lon) => `https://maps.apple.com/?daddr=${lat},${lon}` },
  google: { name: 'Google Maps', url: (lat, lon) => `https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}` },
  waze: { name: 'Waze', url: (lat, lon) => `https://waze.com/ul?ll=${lat},${lon}&navigate=yes` },
};

// Plans n'existe pas sur Android.
if (ANDROID) {
  delete NAV_APPS.apple;
  if (settings.navApp === 'apple') settings.navApp = 'google';
}

const formatKm = (km) => km < 1
  ? `${Math.max(10, Math.round(km * 100) * 10)} ${LANG === 'ar' ? 'م' : 'm'}`
  : `${km.toLocaleString(LOCALE, { maximumFractionDigits: 1 })} ${LANG === 'ar' ? 'كم' : 'km'}`;

const isMine = (m) => settings.mosque && settings.mosque.lat === m.lat && settings.mosque.lon === m.lon;

export function renderMosques(root) {
  let request = 0;
  let origin = null;        // point de départ : la position actuelle, sinon le lieu des prières
  let gpsError = '';
  let map = null;
  let found = { list: [], all: [], reach: 0, partial: false };
  let busy = false;         // une recherche est en cours pour le rayon choisi
  const mapBox = h('div', { class: 'map' });
  const placeName = h('span', {});
  const results = h('div', { class: 'stack' });

  const goButton = (m) => h('a', {
    class: 'btn primary', target: '_blank', rel: 'noopener noreferrer',
    href: NAV_APPS[settings.navApp].url(m.lat, m.lon), 'aria-label': `Y aller : ${m.name}, avec ${NAV_APPS[settings.navApp].name}`,
  }, icon('route'), 'Y aller');

  const describe = (m) => h('div', { class: 'map-card' },
    h('h3', {}, h('bdi', {}, m.name)),
    m.address && h('p', { class: 'muted' }, h('bdi', {}, m.address)),
    h('p', { class: 'muted num' }, formatKm(m.km), isMine(m) && h('strong', {}, ' · Ma mosquée')),
    goButton(m));

  const showOnMap = (m) => {
    if (!map) return;
    map.focus(m);
    mapBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const card = (m) => h('li', { class: 'mosque' },
    h('button', { type: 'button', class: 'mosque-info', 'aria-label': `Voir ${m.name} sur la carte`, onclick: () => showOnMap(m) },
      h('strong', {}, h('bdi', {}, m.name)),
      m.address && h('span', { class: 'muted' }, h('bdi', {}, m.address)),
      h('span', { class: 'muted num' }, formatKm(m.km), isMine(m) && h('strong', {}, ' · Ma mosquée'))),
    h('div', { class: 'mosque-actions' },
      h('button', {
        type: 'button', class: 'btn quiet',
        onclick: () => openMosqueEditor(isMine(m) ? settings.mosque : { name: m.name, address: m.address, lat: m.lat, lon: m.lon, times: {}, jumua: '' }, refresh),
      }, isMine(m) ? 'Modifier ses horaires' : 'Saisir ses horaires'),
      goButton(m)));

  const drawList = () => {
    const { list, partial } = found;
    const km = settings.radius;
    if (!list.length) {
      results.replaceChildren(h('p', { class: 'state', role: 'status' }, `Aucune mosquée répertoriée à moins de ${km} km. Élargis la recherche.`));
      return;
    }
    results.replaceChildren(
      h('p', { class: 'muted', role: 'status' }, `${list.length} mosquée${list.length > 1 ? 's' : ''} à moins de ${km} km de ${origin.name === UNNAMED ? 'ta position actuelle' : origin.name}`),
      partial ? h('p', { class: 'warning' }, 'Le service principal est saturé : cette liste peut être incomplète. Réessaie plus tard.') : '',
      h('ul', { class: 'mosques' }, list.map(card)),
      h('p', { class: 'muted note' }, 'Ligne dorée sur la carte : direction de la qibla'),
      h('p', { class: 'muted note' }, 'Les horaires ne se chargent pas automatiquement : saisis ceux de ta mosquée, ils s’afficheront dans Horaires. Distances à vol d’oiseau. Données © contributeurs OpenStreetMap : une mosquée peut manquer ou avoir changé.'));
  };

  /** Redessine sans relancer la recherche : ma mosquée ou l'app de navigation a changé. */
  const refresh = () => { drawList(); map?.update(found.list, isMine); };

  /** Le cercle et la vue changent tout de suite ; les mosquées déjà connues restent affichées en attendant la suite. */
  const search = async () => {
    const mine = ++request;
    const km = settings.radius;
    map?.setRadius(km);
    const known = found.list.filter((m) => m.km <= km);
    // La dernière recherche allait plus loin et était complète : rien à redemander.
    if (found.reach >= km && !found.partial) { busy = false; found = { ...found, list: found.all.filter((m) => m.km <= km) }; refresh(); return; }
    busy = true;
    if (known.length) { refresh(); results.prepend(loading('Recherche des mosquées…')); } else results.replaceChildren(loading('Recherche des mosquées…'));
    try {
      const answer = await nearbyMosques(origin, km);
      if (mine !== request) return;
      busy = false;
      found = { ...answer, all: answer.list, reach: km };
      refresh();
    } catch {
      if (mine !== request) return;
      busy = false;
      results.replaceChildren(failure('La recherche n’a pas abouti. Vérifie ta connexion ; le service est peut-être saturé.', search));
    }
  };

  const drawMap = async () => {
    map?.destroy();
    map = null;
    const from = origin;
    mapBox.replaceChildren(loading('Chargement de la carte…'));
    try {
      const box = h('div', { class: 'map-canvas' });
      mapBox.replaceChildren(box);
      const made = await createMap(box, from, describe, settings.radius);
      if (!made) return;
      if (!box.isConnected || from !== origin) { made.destroy(); return; }
      map = made;
      map.setRadius(settings.radius, false);
      if (found.list.length) map.update(found.list, isMine);
    } catch {
      if (from === origin) mapBox.replaceChildren(failure('La carte n’a pas pu se charger. La liste reste utilisable.', drawMap));
    }
  };
  const draw = () => {
    placeName.textContent = origin.name === UNNAMED ? t(UNNAMED) : origin.name;
    root.replaceChildren(
      mainHead('Mosquées', h('button', { type: 'button', class: 'place', 'aria-label': 'Actualiser ma position', onclick: start }, icon('pin'), placeName)),
      gpsError ? h('p', { class: 'warning gps' }, `${gpsError} En attendant, les distances partent de ${origin.name}.`) : '',
      h('div', { class: 'mosque-controls' },
        h('div', {}, h('h2', {}, 'Rayon'),
          segmented('Rayon', RADII.map((r) => [r, `${r} km`]), settings.radius, (radius) => { save({ radius }); search(); })),
        h('div', {}, h('h2', {}, 'S’y rendre avec'),
          segmented('App de navigation', Object.entries(NAV_APPS).map(([id, a]) => [id, a.name]), settings.navApp, (navApp) => { save({ navApp }); map?.closePopup(); drawList(); }))),
      h('div', { class: 'mosque-results' }, mapBox, results));
    found = { list: [], all: [], reach: 0, partial: false };
    drawMap();
    search();
  };

  /** Relève la position à chaque ouverture (30 s d'ancienneté au plus), sans toucher au lieu des prières. */
  async function start() {
    const mine = ++request;
    root.replaceChildren(mainHead('Mosquées'), loading('Recherche de ta position…'));
    try {
      origin = await locate(30000);
      gpsError = '';
    } catch (e) {
      origin = settings.place;
      gpsError = e.message;
    }
    if (mine !== request) { origin = null; return; }
    if (!origin) {
      root.replaceChildren(mainHead('Mosquées'),
        h('div', { class: 'welcome stack' }, h('p', { class: 'warning' }, gpsError), placePicker(start)));
      return;
    }
    if (!settings.place) save({ place: origin });
    // Le nom connu sert d'abord ; la ville exacte arrive ensuite, sans bloquer la page.
    if (origin.name === UNNAMED && settings.place.name !== UNNAMED && distanceKm(origin, settings.place) < 3) origin = { ...origin, name: settings.place.name };
    draw();
    if (origin.name !== UNNAMED) return;
    const named = await withCity(origin);
    if (!origin || named.name === UNNAMED || origin.lat !== named.lat || origin.lon !== named.lon) return;
    const sameSpot = settings.place.name === UNNAMED && distanceKm(origin, settings.place) < 3;
    origin.name = named.name;
    placeName.textContent = named.name;
    if (sameSpot) save({ place: { ...settings.place, name: named.name } });
    if (found.list.length && !busy) drawList();
  }

  start();
  return () => { request++; origin = null; map?.destroy(); map = null; };
}