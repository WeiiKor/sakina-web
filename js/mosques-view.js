// Rubrique Mosquées : celles des environs, par rayon, avec l'itinéraire dans l'app de navigation choisie.

import { h, icon, segmented, loading, failure } from './ui.js';
import { settings, save } from './store.js';
import { LOCALE } from './i18n.js';
import { locate, nearbyMosques } from './mosques.js';
import { createMap } from './map.js';
import { placePicker, openMosqueEditor } from './prayer-view.js';

const RADII = [2, 5, 10, 25, 50];

const NAV_APPS = {
  apple: { name: 'Plans', url: (lat, lon) => `https://maps.apple.com/?daddr=${lat},${lon}` },
  google: { name: 'Google Maps', url: (lat, lon) => `https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}` },
  waze: { name: 'Waze', url: (lat, lon) => `https://waze.com/ul?ll=${lat},${lon}&navigate=yes` },
};

const formatKm = (km) => km < 1
  ? `${Math.max(10, Math.round(km * 100) * 10)} m`
  : `${km.toLocaleString(LOCALE, { maximumFractionDigits: 1 })} km`;

const isMine = (m) => settings.mosque && settings.mosque.lat === m.lat && settings.mosque.lon === m.lon;

export function renderMosques(root) {
  let request = 0;
  let origin = null;        // point de départ : la position actuelle, sinon le lieu des prières
  let gpsError = '';
  let map = null;
  let found = { list: [], partial: false };
  const mapBox = h('div', { class: 'map' });
  const results = h('div', { class: 'stack' });

  const goButton = (m) => h('a', {
    class: 'btn primary', target: '_blank', rel: 'noopener noreferrer',
    href: NAV_APPS[settings.navApp].url(m.lat, m.lon), 'aria-label': `Y aller : ${m.name}, avec ${NAV_APPS[settings.navApp].name}`,
  }, icon('route'), 'Y aller');

  const describe = (m) => h('div', { class: 'map-card' },
    h('h3', {}, m.name),
    m.address && h('p', { class: 'muted' }, m.address),
    h('p', { class: 'muted num' }, formatKm(m.km), isMine(m) && h('strong', {}, ' · Ma mosquée')),
    goButton(m));

  const showOnMap = (m) => {
    if (!map) return;
    map.focus(m);
    mapBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const card = (m) => h('li', { class: 'mosque' },
    h('button', { type: 'button', class: 'mosque-info', 'aria-label': `Voir ${m.name} sur la carte`, onclick: () => showOnMap(m) },
      h('strong', {}, m.name),
      m.address && h('span', { class: 'muted' }, m.address),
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
      h('p', { class: 'muted', role: 'status' }, `${list.length} mosquée${list.length > 1 ? 's' : ''} à moins de ${km} km de ${gpsError ? origin.name : 'ta position actuelle'}`),
      partial ? h('p', { class: 'warning' }, 'Le service principal est saturé : cette liste peut être incomplète. Réessaie plus tard.') : '',
      h('ul', { class: 'mosques' }, list.map(card)),
      h('p', { class: 'muted note' }, 'Ligne dorée sur la carte : direction de la qibla.'),
      h('p', { class: 'muted note' }, 'Les horaires ne se chargent pas automatiquement : saisis ceux de ta mosquée, ils s’afficheront dans Horaires. Distances à vol d’oiseau. Données © contributeurs OpenStreetMap : une mosquée peut manquer ou avoir changé.'));
  };

  /** Redessine sans relancer la recherche : ma mosquée ou l'app de navigation a changé. */
  const refresh = () => { drawList(); map?.update(found.list, settings.radius, isMine); };

  const search = async () => {
    const mine = ++request;
    results.replaceChildren(loading('Recherche des mosquées…'));
    try {
      const answer = await nearbyMosques(origin, settings.radius);
      if (mine !== request) return;
      found = answer;
      refresh();
    } catch {
      if (mine === request) results.replaceChildren(failure('La recherche n’a pas abouti. Vérifie ta connexion ; le service est peut-être saturé.', search));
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
      const made = await createMap(box, from, describe);
      if (!made) return;
      if (!box.isConnected || from !== origin) { made.destroy(); return; }
      map = made;
      if (found.list.length) map.update(found.list, settings.radius, isMine);
    } catch {
      if (from === origin) mapBox.replaceChildren(failure('La carte n’a pas pu se charger. La liste reste utilisable.', drawMap));
    }
  };
  const draw = () => {
    root.replaceChildren(
      h('header', { class: 'page-head' }, h('h1', {}, 'Mosquées'),
        h('button', { type: 'button', class: 'place', 'aria-label': 'Actualiser ma position', onclick: start }, icon('pin'), gpsError ? 'Me localiser' : 'Ma position')),
      gpsError ? h('p', { class: 'warning gps' }, `${gpsError} En attendant, les distances partent de ${origin.name}.`) : '',
      h('div', { class: 'mosque-controls' },
        h('div', {}, h('h2', {}, 'Rayon'),
          segmented('Rayon', RADII.map((r) => [r, `${r} km`]), settings.radius, (radius) => { save({ radius }); search(); })),
        h('div', {}, h('h2', {}, 'S’y rendre avec'),
          segmented('App de navigation', Object.entries(NAV_APPS).map(([id, a]) => [id, a.name]), settings.navApp, (navApp) => { save({ navApp }); map?.closePopup(); drawList(); }))),
      h('div', { class: 'mosque-results' }, mapBox, results));
    found = { list: [], partial: false };
    drawMap();
    search();
  };

  /** Relève la position à chaque ouverture (30 s d'ancienneté au plus), sans toucher au lieu des prières. */
  async function start() {
    const mine = ++request;
    root.replaceChildren(h('header', { class: 'page-head' }, h('h1', {}, 'Mosquées')), loading('Recherche de ta position…'));
    try {
      origin = await locate(30000);
      gpsError = '';
    } catch (e) {
      origin = settings.place;
      gpsError = e.message;
    }
    if (mine !== request) { origin = null; return; }
    if (!origin) {
      root.replaceChildren(h('header', { class: 'page-head' }, h('h1', {}, 'Mosquées')),
        h('div', { class: 'welcome stack' }, h('p', { class: 'warning' }, gpsError), placePicker(start)));
      return;
    }
    if (!settings.place) save({ place: origin });
    draw();
  }

  start();
  return () => { request++; origin = null; map?.destroy(); map = null; };
}