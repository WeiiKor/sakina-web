// Carte interactive : moteur MapLibre, fond OpenFreeMap (données OpenStreetMap). Chargée à la première ouverture.

import { h, icon } from './ui.js';
import { t } from './i18n.js';
import { pathToKaaba } from './calendar.js';

const LIB = 'https://cdn.jsdelivr.net/npm/maplibre-gl@5.24.2/dist/maplibre-gl';
// Fond clair dans tous les thèmes : le fond sombre rend les rues illisibles.
const STYLE = 'https://tiles.openfreemap.org/styles/liberty';
const BROWN = '#7a4b2a';
const FRENCH = {
  'NavigationControl.ZoomIn': 'Zoomer',
  'NavigationControl.ZoomOut': 'Dézoomer',
  'NavigationControl.ResetBearing': 'Remettre le nord en haut',
  'AttributionControl.ToggleAttribution': 'Sources de la carte',
  'Popup.Close': 'Fermer',
  'Map.Title': 'Carte',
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

/** Crée la carte dans `box`. describe(mosquée) rend le contenu de la bulle. */
export async function createMap(box, origin, describe) {
  const gl = await loadLibrary();
  if (!box.isConnected) return null;

  const map = new gl.Map({
    container: box,
    style: STYLE,
    center: [origin.lon, origin.lat],
    zoom: 12,
    locale: Object.fromEntries(Object.entries(FRENCH).map(([k, v]) => [k, t(v)])),
    attributionControl: { compact: true },
    pitchWithRotate: false,
  });
  map.addControl(new gl.NavigationControl({ visualizePitch: false }), 'top-right');
  const ready = new Promise((resolve) => { map.once('load', resolve); });
  ready.then(() => {
    map.addSource('qibla', { type: 'geojson', data: { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: pathToKaaba(origin, 400) } } });
    map.addLayer({ id: 'qibla', type: 'line', source: 'qibla', paint: { 'line-color': '#c98a2b', 'line-width': 4, 'line-opacity': 0.85 } });
  }).catch(() => {});

  new gl.Marker({ element: h('span', { class: 'map-me', role: 'img', 'aria-label': 'Point de départ' }) })
    .setLngLat([origin.lon, origin.lat]).addTo(map);

  let markers = [];
  let popup = null;
  let shown = [];

  const open = (m) => {
    popup?.remove();
    popup = new gl.Popup({ offset: 40, maxWidth: '270px', focusAfterOpen: false })
      .setLngLat([m.lon, m.lat]).setDOMContent(describe(m)).addTo(map);
  };

  return {
    async update(list, km, isMine) {
      popup?.remove();
      markers.forEach((x) => x.remove());
      shown = list;
      // Du plus loin au plus proche : les plus proches passent au-dessus.
      markers = [...list].reverse().map((m) => {
        const pin = h('button', {
          type: 'button', class: isMine(m) ? 'map-pin mine' : 'map-pin', 'aria-label': m.name,
          onclick: (e) => { e.stopPropagation(); open(m); },
        }, icon('mosque'));
        return new gl.Marker({ element: pin, anchor: 'bottom' }).setLngLat([m.lon, m.lat]).addTo(map);
      });

      const bounds = new gl.LngLatBounds([origin.lon, origin.lat], [origin.lon, origin.lat]);
      if (list.length) list.forEach((m) => bounds.extend([m.lon, m.lat]));
      else circle(origin, km).geometry.coordinates[0].forEach((p) => bounds.extend(p));
      map.fitBounds(bounds, { padding: { top: 70, bottom: 40, left: 45, right: 55 }, maxZoom: 15, duration: 600 });

      await ready;
      if (shown !== list) return;
      const data = circle(origin, km);
      if (map.getSource('radius')) { map.getSource('radius').setData(data); return; }
      map.addSource('radius', { type: 'geojson', data });
      map.addLayer({ id: 'radius-fill', type: 'fill', source: 'radius', paint: { 'fill-color': BROWN, 'fill-opacity': 0.05 } });
      map.addLayer({ id: 'radius-line', type: 'line', source: 'radius', paint: { 'line-color': BROWN, 'line-width': 2, 'line-dasharray': [2, 2] } });
    },
    focus(m) {
      map.flyTo({ center: [m.lon, m.lat], zoom: Math.max(map.getZoom(), 15), duration: 900 });
      open(m);
    },
    closePopup: () => popup?.remove(),
    destroy: () => map.remove(),
  };
}
