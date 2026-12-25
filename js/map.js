// Carte interactive : moteur MapLibre, fond OpenFreeMap (données OpenStreetMap). Chargée à la première ouverture.

import { h, icon } from './ui.js';
import { settings } from './store.js';
import { paletteColors } from './palette.js';
import { t } from './i18n.js';
import { pathToKaaba } from './calendar.js';

const LIB = 'https://cdn.jsdelivr.net/npm/maplibre-gl@5.24.2/dist/maplibre-gl';
// Fond clair dans tous les thèmes : le fond sombre rend les rues illisibles.
const STYLE = 'https://tiles.openfreemap.org/styles/liberty';
/** Couleur de la palette choisie, en version claire : le fond de carte l'est toujours. */
const brand = () => paletteColors(settings.palette, false).accent;
const FRENCH = {
  'NavigationControl.ZoomIn': 'Zoomer',
  'NavigationControl.ZoomOut': 'Dézoomer',
  'NavigationControl.ResetBearing': 'Remettre le nord en haut',
  'AttributionControl.ToggleAttribution': 'Sources de la carte',
  'Popup.Close': 'Fermer',
  'Map.Title': 'Carte',
  'CooperativeGesturesHandler.MobileHelpText': 'Deux doigts pour bouger la carte',
  'CooperativeGesturesHandler.WindowsHelpText': 'Ctrl + molette pour zoomer',
  'CooperativeGesturesHandler.MacHelpText': '⌘ + molette pour zoomer',
};

const element = (tag, attrs) => new Promise((resolve, reject) => {
  const el = Object.assign(document.createElement(tag), { crossOrigin: 'anonymous', ...attrs });
  el.onload = resolve;
  el.onerror = () => { el.remove(); reject(new Error('Carte inaccessible')); };
  document.head.append(el);
});

// Les empreintes (integrity) garantissent que le fichier reçu est bien celui qui a été contrôlé.
let library;
const loadLibrary = () => (library ??= Promise.all([
  element('link', { rel: 'stylesheet', href: `${LIB}.css`, integrity: 'sha384-uTttxo/aOKbdE5RlD/SPzSDoDmNvGlUYPjONi2MN/b7c9HPSvW07OIuyP7uL6jxK' }),
  element('script', { src: `${LIB}.js`, integrity: 'sha384-X6kbdejl82fAIaiA17OIV7LfhWyT6rQvwuUjE6h1+vcrMM+DMjVkzy6lgHDrNksF' }),
]).then(() => window.maplibregl).catch((e) => { library = null; throw e; }));

function circle({ lat, lon }, km) {
  const ring = Array.from({ length: 73 }, (_, i) => {
    const a = (i / 36) * Math.PI;
    return [lon + (km / (111.32 * Math.cos((lat * Math.PI) / 180))) * Math.cos(a), lat + (km / 111.32) * Math.sin(a)];
  });
  return { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [ring] } };
}

/** Zone qui contient tout le cercle. */
function around(gl, origin, km) {
  const bounds = new gl.LngLatBounds([origin.lon, origin.lat], [origin.lon, origin.lat]);
  circle(origin, km).geometry.coordinates[0].forEach((p) => bounds.extend(p));
  return bounds;
}
const VIEW = { padding: { top: 26, bottom: 26, left: 26, right: 26 } };

/** Crée la carte dans `box`. describe(mosquée) rend le contenu de la bulle. */
export async function createMap(box, origin, describe, radius) {
  const gl = await loadLibrary();
  if (!box.isConnected) return null;

  box.style.setProperty('--pin', brand());
  const map = new gl.Map({
    container: box,
    style: STYLE,
    bounds: around(gl, origin, radius),
    fitBoundsOptions: VIEW,
    // Un doigt fait défiler la page, deux doigts bougent la carte. En plein écran, un doigt suffit.
    cooperativeGestures: true,
    locale: Object.fromEntries(Object.entries(FRENCH).map(([k, v]) => [k, t(v)])),
    attributionControl: { compact: true },
    pitchWithRotate: false,
  });
  map.addControl(new gl.NavigationControl({ visualizePitch: false }), 'top-right');
  const ready = new Promise((resolve) => { map.once('style.load', resolve); });

  const full = h('button', { type: 'button', class: 'map-full', 'aria-label': 'Agrandir la carte', onclick: () => expand(!box.parentElement.classList.contains('expanded')) }, icon('expand'));
  function expand(on) {
    const frame = box.parentElement;
    if (!frame) return;
    frame.classList.toggle('expanded', on);
    document.body.classList.toggle('map-open', on);
    full.replaceChildren(icon(on ? 'close' : 'expand'));
    full.setAttribute('aria-label', t(on ? 'Réduire la carte' : 'Agrandir la carte'));
    if (on) map.cooperativeGestures.disable(); else map.cooperativeGestures.enable();
    map.resize();
  }
  box.append(full);
  ready.then(() => {
    map.addSource('qibla', { type: 'geojson', data: { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: pathToKaaba(origin, 400) } } });
    map.addLayer({ id: 'qibla', type: 'line', source: 'qibla', paint: { 'line-color': '#c98a2b', 'line-width': 4, 'line-opacity': 0.85 } });
  }).catch(() => {});

  new gl.Marker({ element: h('span', { class: 'map-me', role: 'img', 'aria-label': 'Point de départ' }) })
    .setLngLat([origin.lon, origin.lat]).addTo(map);

  let markers = [];
  let popup = null;
  let radiusTurn = 0;

  const open = (m) => {
    popup?.remove();
    popup = new gl.Popup({ offset: 40, maxWidth: '270px', focusAfterOpen: false })
      .setLngLat([m.lon, m.lat]).setDOMContent(describe(m)).addTo(map);
  };

  return {
    /** Cercle et cadrage : immédiats, sans attendre la liste. */
    async setRadius(km, smooth = true) {
      const mine = ++radiusTurn;
      popup?.remove();
      map.fitBounds(around(gl, origin, km), { ...VIEW, duration: smooth ? 650 : 0 });
      await ready;
      if (mine !== radiusTurn) return;
      const data = circle(origin, km);
      if (map.getSource('radius')) { map.getSource('radius').setData(data); return; }
      map.addSource('radius', { type: 'geojson', data });
      map.addLayer({ id: 'radius-fill', type: 'fill', source: 'radius', paint: { 'fill-color': brand(), 'fill-opacity': 0.05 } });
      map.addLayer({ id: 'radius-line', type: 'line', source: 'radius', paint: { 'line-color': brand(), 'line-width': 2, 'line-dasharray': [2, 2] } });
    },
    update(list, isMine) {
      popup?.remove();
      markers.forEach((x) => x.remove());
      // Du plus loin au plus proche : les plus proches passent au-dessus.
      markers = [...list].reverse().map((m) => {
        const pin = h('button', {
          type: 'button', class: isMine(m) ? 'map-pin mine' : 'map-pin', 'aria-label': m.name,
          onclick: (e) => { e.stopPropagation(); open(m); },
        }, icon('mosque'));
        return new gl.Marker({ element: pin, anchor: 'bottom' }).setLngLat([m.lon, m.lat]).addTo(map);
      });
    },
    focus(m) {
      map.flyTo({ center: [m.lon, m.lat], zoom: Math.max(map.getZoom(), 15), duration: 900 });
      open(m);
    },
    closePopup: () => popup?.remove(),
    destroy: () => { document.body.classList.remove('map-open'); box.parentElement?.classList.remove('expanded'); map.remove(); },
  };
}
