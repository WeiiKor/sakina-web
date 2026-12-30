// Position, recherche de ville (Open-Meteo) et mosquées voisines (données OpenStreetMap).

import { fetchJSON } from './ui.js';
import { LANG } from './i18n.js';
import { NATIVE, nativePosition } from './native.js';
import { ANDROID, androidPosition } from './android.js';

const CACHE_KEY = 'sakina.mosques-2';
const CACHE_MS = 7 * 864e5;

/** Nom d’une position dont on ne connaît pas encore la ville. */
export const UNNAMED = 'Ma position';

/** Position GPS, arrondie à ~100 m : largement assez précis pour les horaires. */
export function locate(maximumAge = 600000) {
  return new Promise((resolve, reject) => {
    const found = (coords) => resolve({
      name: UNNAMED,
      lat: Number(coords.latitude.toFixed(3)),
      lon: Number(coords.longitude.toFixed(3)),
      tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
    });
    if (ANDROID) {
      androidPosition().then(found, (e) => reject(new Error(e.message === 'refus' ? 'Localisation refusée. Autorise-la dans les réglages de l’appareil.' : 'Position introuvable pour le moment.')));
      return;
    }
    if (NATIVE) {
      nativePosition(maximumAge).then(found, () => reject(new Error('Localisation refusée. Autorise-la dans les réglages de l’appareil.')));
      return;
    }
    if (!navigator.geolocation) { reject(new Error('Localisation indisponible sur cet appareil.')); return; }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => found(coords),
      (e) => reject(new Error(e.code === 1
        ? 'Localisation refusée. Autorise-la dans les réglages de l’appareil.'
        : 'Position introuvable pour le moment.')),
      { timeout: 15000, maximumAge });
  });
}

/** Remplace « Ma position » par le nom de la ville. Une position à 1 km près suffit, on n'envoie pas mieux. Sans réseau, le lieu est rendu tel quel. */
export async function withCity(place) {
  if (place.name !== UNNAMED) return place;
  try {
    const { address: a = {} } = await fetchJSON(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=13&accept-language=${LANG}&lat=${place.lat.toFixed(2)}&lon=${place.lon.toFixed(2)}`, { timeout: 6000 });
    return { ...place, name: a.city || a.town || a.village || a.municipality || a.hamlet || a.county || UNNAMED };
  } catch { return place; }
}

export async function searchCity(name) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?count=6&language=${LANG}&name=${encodeURIComponent(name)}`;
  return ((await fetchJSON(url)).results || []).map((r) => ({
    name: r.name,
    detail: [r.admin1, r.country].filter(Boolean).join(', '),
    lat: r.latitude,
    lon: r.longitude,
    tz: r.timezone,
  }));
}

export function distanceKm(a, b) {
  const rad = Math.PI / 180;
  const s = Math.sin((b.lat - a.lat) * rad / 2) ** 2
    + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin((b.lon - a.lon) * rad / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(s));
}

const street = (number, road, city) => [[number, road].filter(Boolean).join(' '), city].filter(Boolean).join(', ');
const pause = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });

/** Source principale : liste complète, mais serveur public souvent saturé. */
async function fromOverpass(place, km) {
  const query = `[out:json][timeout:20];nwr["amenity"="place_of_worship"]["religion"="muslim"](around:${km * 1000},${place.lat},${place.lon});out center tags 1000;`;
  const { elements, remark } = await fetchJSON('https://overpass-api.de/api/interpreter', {
    method: 'POST', body: new URLSearchParams({ data: query }), timeout: 22000,
  });
  if (remark && !elements.length) throw new Error(remark);
  return elements.map((e) => {
    const t = e.tags || {};
    const { lat, lon } = e.center || e;
    return { name: t[`name:${LANG}`] || t.name, address: street(t['addr:housenumber'], t['addr:street'], t['addr:city']), lat, lon };
  });
}

/** Secours : mêmes données, mais recherche par mot, donc parfois incomplète. */
async function fromNominatim(place, km) {
  const dLat = km / 111;
  const dLon = dLat / Math.max(0.05, Math.cos(place.lat * Math.PI / 180));
  const box = [place.lon - dLon, place.lat + dLat, place.lon + dLon, place.lat - dLat].map((n) => n.toFixed(4)).join(',');
  const search = (word) => fetchJSON(`https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(word)}&limit=40&bounded=1&addressdetails=1&extratags=1&accept-language=${LANG}&viewbox=${box}`);
  const rows = await search('mosquée');
  await pause(1100); // une requête par seconde au plus, règle du service
  rows.push(...await search('mosque').catch(() => []));
  const unique = [...new Map(rows.map((r) => [`${r.osm_type}${r.osm_id}`, r])).values()];
  return unique.filter((r) => r.type === 'place_of_worship' && r.extratags?.religion === 'muslim').map((r) => ({
    name: r.name,
    address: street(r.address?.house_number, r.address?.road, r.address?.city || r.address?.town || r.address?.village),
    lat: Number(r.lat),
    lon: Number(r.lon),
  }));
}

function readCache(key) {
  try {
    const hit = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}')[key];
    return hit && Date.now() - hit.at < CACHE_MS ? hit.list : null;
  } catch { return null; }
}

function writeCache(key, list) {
  try {
    const all = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}');
    const recent = Object.entries({ ...all, [key]: { at: Date.now(), list } }).sort((a, b) => b[1].at - a[1].at).slice(0, 8);
    localStorage.setItem(CACHE_KEY, JSON.stringify(Object.fromEntries(recent)));
  } catch { /* cache facultatif */ }
}

export async function nearbyMosques(place, km) {
  const key = `${place.lat},${place.lon},${km}`;
  const cached = readCache(key);
  if (cached) return { list: cached, partial: false };

  const attempts = [
    () => fromOverpass(place, km),
    () => pause(1500).then(() => fromOverpass(place, km)),
    () => fromNominatim(place, km),
  ];
  let found;
  let error;
  let partial = false;
  for (const attempt of attempts) {
    partial = attempt === attempts.at(-1);
    try { found = await attempt(); break; } catch (e) { error = e; }
  }
  if (!found) throw error;

  const list = found
    .map((m) => ({ ...m, name: m.name || 'Mosquée sans nom', km: distanceKm(place, m) }))
    .filter((m) => m.km <= km)
    .sort((a, b) => a.km - b.km);
  if (list.length && !partial) writeCache(key, list);
  return { list, partial };
}