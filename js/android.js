// Pont avec l'app Android (android/app, objet SakinaAndroid). Ailleurs, ANDROID vaut null et rien ici ne s'exécute.
// Android programme lui-même les prières, à partir des réglages reçus : l'app n'a pas besoin d'être rouverte.

import { settings, save, onSave, getItem } from './store.js';
import { widgetColors } from './palette.js';

export const ANDROID = window.SakinaAndroid || null;

const listeners = new Map(); // nom → fonctions
const waiting = new Map();   // demandes en attente d'une réponse d'Android

/** Appelé par Android. */
window.sakinaEvent = (name, data) => {
  if (name === 'reply') { waiting.get(data.id)?.(data.value); waiting.delete(data.id); return; }
  if (name === 'ticks') { takeTicks(); return; }
  if (name === 'open') { if (/^[a-z0-9/-]+$/.test(data.page || '')) window.location.hash = `#/${data.page}`; return; }
  listeners.get(name)?.forEach((fn) => fn(data));
};

/** Bouton retour du téléphone : ferme un volet, sinon revient d'une page. Rend false s'il faut quitter l'app. */
window.sakinaBack = () => {
  const click = (selector) => { const el = document.querySelector(selector); el?.click(); return Boolean(el); };
  if (click('.map.expanded .map-full') || click('body.panel-open #panel .panel-head .icon-btn') || click('#view [data-back]')) return true;
  if (/^#?\/?(prieres)?$/.test(window.location.hash.replace('#/', ''))) return false;
  window.location.hash = '#/prieres';
  return true;
};

let count = 0;
const ask = (start) => new Promise((resolve) => { const id = `d${++count}`; waiting.set(id, resolve); start(id); });

/** Suit un événement venu d'Android. */
export function onAndroid(name, fn) {
  if (!ANDROID) return;
  if (!listeners.has(name)) listeners.set(name, new Set());
  listeners.get(name).add(fn);
}

/** Boussole d'Android, avec la même forme que le module iPhone. */
export const androidSensor = ANDROID && {
  addListener: (name, fn) => {
    if (!listeners.has(name)) listeners.set(name, new Set());
    listeners.get(name).add(fn);
    return Promise.resolve({ remove: () => listeners.get(name).delete(fn) });
  },
  startHeading: () => Promise.resolve(ANDROID.startHeading()),
  stopHeading: () => Promise.resolve(ANDROID.stopHeading()),
};

/** { latitude, longitude }, ou une erreur 'refus' / 'introuvable'. */
export const androidPosition = async () => {
  const found = await ask((id) => ANDROID.locate(id));
  if (typeof found === 'string') throw new Error(found);
  return found;
};

/** 'granted' ou 'denied'. */
export const androidPermission = () => ask((id) => ANDROID.requestNotifications(id));

/** Prières cochées dans un widget ou sur la montre pendant que l'app était fermée. */
function takeTicks() {
  const ticks = JSON.parse(ANDROID.takeTicks());
  if (!ticks.length) return;
  const tracker = { ...settings.tracker };
  for (const { day, prayer, done } of ticks) {
    const list = (tracker[day] || []).filter((x) => x !== prayer);
    tracker[day] = done ? [...list, prayer] : list;
  }
  save({ tracker });
  window.dispatchEvent(new Event('tracker-changed'));
}

const base64 = (buffer) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result.split(',')[1]);
  reader.onerror = () => reject(reader.error);
  reader.readAsDataURL(new Blob([buffer]));
});

/** Donne à Android les adhans importés qu'il n'a pas encore. */
async function shareSounds() {
  for (const { id } of settings.mySounds) {
    if (ANDROID.hasSound(id)) continue;
    const file = await getItem('audio', id).catch(() => null);
    if (file) ANDROID.saveSound(id, await base64(file.data));
  }
}

let last = '';
function push(alertFor, reminders) {
  const { lang, theme, place, source, method, custom, asr, highLat, adjust, mosque } = settings;
  const recent = Object.keys(settings.tracker).sort().slice(-20);
  const json = JSON.stringify({
    lang, theme, colors: widgetColors(settings.palette), place, source, method, custom, asr, highLat, adjust, mosque,
    alerts: Object.fromEntries(['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].map((id) => [id, alertFor(id)])),
    tracker: Object.fromEntries(recent.map((day) => [day, settings.tracker[day]])),
    reminders: reminders(),
  });
  if (json === last) return;
  last = json;
  ANDROID.setSettings(json);
}

/** reminders() rend les rappels autres que les prières : Al-Kahf, révision, hadith, zakat. */
export function startAndroid(alertFor, reminders) {
  takeTicks();
  let timer;
  const later = () => { clearTimeout(timer); timer = setTimeout(() => push(alertFor, reminders), 400); };
  onSave(later);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { takeTicks(); later(); } });
  later();
  shareSounds();
  onSave(shareSounds);
}
