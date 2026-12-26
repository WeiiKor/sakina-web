// Alertes de prière : réglages, sons, vibrations et déclenchement pendant que l'app est ouverte.
// App fermée : c'est js/native.js qui programme les notifications, dans la version iPhone / iPad.

import { settings, save, getItem, putItem, removeItems } from './store.js';
import { aroundNow } from './schedule.js';
import { LANG, t } from './i18n.js';
import { pauseRecitation } from './recitation.js';
import { dueSurahs } from './revision.js';
import { kahfDue, KAHF_LINK } from './kahf.js';
import { zakatDue, zakatMessage, ZAKAT_LINK } from './hawl.js';
import { NATIVE, startNative, requestNativePermission, forgetSound, testNative, ringsAsAlarm } from './native.js';
import { hadithMessage, HADITH_LINK } from './hadith-day.js';
import { dayKey } from './progress.js';
import { clock } from './prayer-times.js';
import { ANDROID } from './android.js';

const CDN = 'https://cdn.aladhan.com/audio/adhans';

// Enregistrements publiés sur aladhan.com/download-adhans, lus en ligne sans être recopiés dans l'app.
export const ADHANS = [
  { id: 'alafasy-1', name: 'Mishary Alafasy', url: `${CDN}/a9.mp3` },
  { id: 'alafasy-2', name: 'Mishary Alafasy, deuxième version', url: `${CDN}/a7.mp3`, skip: 4.9 },
  { id: 'alafasy-3', name: 'Mishary Alafasy, Dubaï One TV', url: `${CDN}/a4.mp3` },
  { id: 'nafees', name: 'Ahmad al-Nafees', url: `${CDN}/a1.mp3`, skip: 8.7 },
  { id: 'zahrani', name: 'Mansour Al-Zahrani', url: `${CDN}/a11-mansour-al-zahrani.mp3` },
  { id: 'ozcan', name: 'Hafiz Mustafa Özcan (Turquie)', url: `${CDN}/a2.mp3` },
];

export const VIBRATIONS = {
  off: { name: 'Aucune', pattern: [] },
  short: { name: 'Courte', pattern: [300] },
  double: { name: 'Double', pattern: [250, 150, 250] },
  long: { name: 'Longue', pattern: [1200] },
  repeat: { name: 'Insistante', pattern: [600, 300, 600, 300, 600, 300, 600] },
};
export const canVibrate = 'vibrate' in navigator;

const DEFAULT = { on: false, sound: 'alafasy-1', vibration: 'double', before: 0 };
export const alertFor = (id) => ({ ...DEFAULT, ...settings.alerts[id] });
export const saveAlert = (id, patch) => save({ alerts: { ...settings.alerts, [id]: { ...alertFor(id), ...patch } } });

/* ---------- Sons ---------- */

/** Trois notes douces, fabriquées sur place : disponibles hors ligne. */
function makeChime() {
  const rate = 22050;
  const length = rate * 2.4;
  const view = new DataView(new ArrayBuffer(44 + length * 2));
  const text = (at, s) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  text(0, 'RIFF'); view.setUint32(4, 36 + length * 2, true); text(8, 'WAVEfmt ');
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
  view.setUint32(24, rate, true); view.setUint32(28, rate * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true);
  text(36, 'data'); view.setUint32(40, length * 2, true);
  const notes = [[0, 523.25], [0.4, 659.25], [0.8, 783.99]];
  for (let i = 0; i < length; i++) {
    let v = 0;
    for (const [start, freq] of notes) {
      const t = i / rate - start;
      if (t > 0) v += Math.sin(2 * Math.PI * freq * t) * Math.exp(-3 * t) * Math.min(1, t * 80);
    }
    view.setInt16(44 + i * 2, v * 9000, true);
  }
  return URL.createObjectURL(new Blob([view], { type: 'audio/wav' }));
}
let chimeUrl;
const chime = () => (chimeUrl ??= makeChime());

const player = new Audio();
player.preload = 'none';
let playing = null;       // identifiant du son en cours
let customUrl = null;
const watchers = new Set();
export const onPlayer = (fn) => { watchers.add(fn); return () => watchers.delete(fn); };
const changed = (id) => { playing = id; watchers.forEach((fn) => fn(id)); };
player.addEventListener('ended', () => { if (playing) changed(null); });

export const nowPlaying = () => playing;

export function stopSound() {
  player.pause();
  navigator.vibrate?.(0);
  changed(null);
}

async function urlOf(id) {
  if (id === 'chime') return chime();
  const adhan = ADHANS.find((a) => a.id === id);
  if (adhan) return adhan.skip ? `${adhan.url}#t=${adhan.skip}` : adhan.url; // saute le blanc du début
  const file = await getItem('audio', id);
  if (!file) throw new Error('Son introuvable');
  if (customUrl) URL.revokeObjectURL(customUrl);
  customUrl = URL.createObjectURL(new Blob([file.data], { type: file.type }));
  return customUrl;
}

/** Joue un son. Rend false si la lecture n'a pas pu démarrer. */
export async function playSound(id) {
  stopSound();
  if (id === 'none') return true;
  pauseRecitation();
  changed(id);
  try {
    const url = await urlOf(id);
    if (playing !== id) return true; // arrêté entre-temps
    player.src = url;
    await player.play();
    return true;
  } catch (e) {
    if (e.name === 'AbortError') return true;
    if (playing === id) changed(null);
    return false;
  }
}

/** Un vrai silence d'un dixième de seconde. */
function silence() {
  const bytes = 44 + 800;
  const view = new DataView(new ArrayBuffer(bytes));
  const text = (at, s) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  text(0, 'RIFF'); view.setUint32(4, bytes - 8, true); text(8, 'WAVEfmt ');
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
  view.setUint32(24, 8000, true); view.setUint32(28, 8000, true); view.setUint16(32, 1, true); view.setUint16(34, 8, true);
  text(36, 'data'); view.setUint32(40, 800, true);
  for (let i = 44; i < bytes; i++) view.setUint8(i, 128);
  return URL.createObjectURL(new Blob([view], { type: 'audio/wav' }));
}

// iPhone : un son ne peut partir seul que si le lecteur a déjà servi après un toucher.
// On lui fait donc jouer un silence. Un carillon « en sourdine » s'entendait parfois.
addEventListener('pointerup', () => {
  if (playing) return;
  player.src = silence();
  player.play().catch(() => {});
}, { once: true });

const MAX_MB = 25;

export async function importSound(file) {
  if (!file.type.startsWith('audio/') && !/\.(mp3|m4a|aac|wav|ogg|opus|caf|aiff?)$/i.test(file.name)) throw new Error('Choisis un fichier audio (MP3, M4A, WAV…).');
  if (file.size > MAX_MB * 1e6) throw new Error(`Fichier trop lourd : ${MAX_MB} Mo au maximum.`);
  const id = `file-${Date.now()}`;
  await putItem('audio', id, { type: file.type, data: await file.arrayBuffer() });
  save({ mySounds: [...settings.mySounds, { id, name: file.name.replace(/\.[^.]+$/, '') }] });
  return id;
}

export async function deleteSound(id) {
  if (playing === id) stopSound();
  await removeItems('audio', id);
  forgetSound(id);
  const alerts = Object.fromEntries(Object.entries(settings.alerts)
    .map(([prayer, a]) => [prayer, a.sound === id ? { ...a, sound: DEFAULT.sound } : a]));
  save({ mySounds: settings.mySounds.filter((s) => s.id !== id), alerts });
}

/* ---------- Déclenchement ---------- */

/** Sons à préparer pour les notifications natives. */
const nativeSounds = { chime, adhans: Object.fromEntries(ADHANS.map((a) => [a.id, a.url])) };

/** Une vraie alerte, à entendre téléphone verrouillé. */
export const tryLocked = (prayer) => testNative(prayer, alertFor(prayer.id), nativeSounds);

export async function askPermission() {
  if (NATIVE) return requestNativePermission(alertFor, nativeSounds);
  if (!('Notification' in window)) return 'unsupported';
  return Notification.permission === 'default' ? Notification.requestPermission() : Notification.permission;
}

async function systemNotification(title, body, vibration, link = '#/prieres') {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  const pattern = VIBRATIONS[vibration]?.pattern;
  const registration = await navigator.serviceWorker?.getRegistration();
  await registration?.showNotification(title, {
    body, tag: `sakina-${link}`, icon: 'icons/icon-192.png', lang: LANG, data: { link },
    ...(canVibrate && pattern?.length ? { vibrate: pattern } : {}),
  });
}

const LATE = 2 * 60e3; // au-delà de deux minutes de retard, l'alerte n'a plus de sens

/** Alertes dues maintenant et pas encore données. */
export function dueAlerts(now, done) {
  return aroundNow().flatMap((p) => {
    const a = alertFor(p.id);
    if (!a.on) return [];
    return [
      { prayer: p, alert: a, kind: 'time', at: p.at },
      a.before > 0 && { prayer: p, alert: a, kind: 'reminder', at: p.at - a.before * 60e3 },
    ].filter(Boolean);
  }).filter((x) => x.at <= now && now - x.at < LATE && !done.includes(`${x.prayer.id}-${x.kind}-${x.at}`));
}

/** Donne une alerte : bandeau, notification, son et vibration. */
export async function fire({ prayer, alert, kind, at }, showBanner) {
  if (ANDROID) { ANDROID.tryAlert(prayer.id); return; }
  const reminder = kind === 'reminder';
  const title = t(reminder ? `${prayer.fr} dans ${alert.before} min` : `C’est l’heure de ${prayer.fr}`);
  const time = clock(reminder ? at + alert.before * 60e3 : at, settings.place.tz);
  showBanner(title, `${settings.place.name}, ${time}`);
  systemNotification(title, `${settings.place.name}, ${time}`, alert.vibration).catch(() => {});
  const sound = reminder && alert.sound !== 'none' ? 'chime' : alert.sound;
  if (!await playSound(sound)) await playSound('chime'); // adhan injoignable hors ligne
  const { pattern } = VIBRATIONS[alert.vibration] || VIBRATIONS.off;
  if (canVibrate && pattern.length) navigator.vibrate(pattern);
}

document.addEventListener('recitation-start', () => { if (playing) stopSound(); });

const DONE_KEY = 'sakina.alerts-done';

/** Rappel de révision du Coran, à l'heure choisie, s'il y a des sourates à revoir. */
function remindRevision(showBanner) {
  if (!settings.reviseAt) return;
  const now = new Date();
  const at = new Date(now);
  at.setHours(...settings.reviseAt.split(':').map(Number), 0, 0);
  const today = at.toDateString();
  if (now < at || now - at > LATE || localStorage.getItem('sakina.revision-done') === today) return;
  localStorage.setItem('sakina.revision-done', today);
  const count = dueSurahs().length;
  if (!count) return;
  const title = t('Réviser le Coran');
  const text = t(`${count} sourate${count > 1 ? 's' : ''} à réviser aujourd’hui`);
  showBanner(title, text, '#/coran/revision');
  systemNotification(title, text, 'double', '#/coran/revision').catch(() => {});
  playSound('chime');
}

/** Hadith du jour, à l'heure choisie, s'il n'est pas déjà lu. */
function remindHadith(showBanner) {
  const KEY = 'sakina.hadith-done';
  if (!settings.hadith.on) return;
  const now = new Date();
  const at = new Date(now);
  at.setHours(...settings.hadith.at.split(':').map(Number), 0, 0);
  const today = dayKey();
  const mark = `${today} ${settings.hadith.at}`; // une heure changée dans la journée compte de nouveau
  if (now < at || now - at > LATE || localStorage.getItem(KEY) === mark) return;
  localStorage.setItem(KEY, mark);
  const message = hadithMessage(today);
  if (!message) return;
  showBanner(message.title, 'Il t’attend, touche « Ouvrir ».', HADITH_LINK);
  systemNotification(message.title, message.body, 'double', HADITH_LINK).catch(() => {});
  playSound('chime');
}

/** Al-Kahf : jeudi soir après le Maghrib et vendredi matin après le Fajr, tant qu'elle n'est pas notée comme lue. */
function remindKahf(showBanner) {
  const KEY = 'sakina.kahf-done';
  let done;
  try { done = JSON.parse(localStorage.getItem(KEY)) || []; } catch { done = []; }
  const due = kahfDue(done);
  if (!due) return;
  localStorage.setItem(KEY, JSON.stringify([...done, due.id].slice(-6)));
  const title = t('Lire la sourate Al-Kahf');
  const text = t(due.part === 'evening' ? `C’est la nuit du vendredi` : `C’est vendredi`);
  showBanner(title, text, KAHF_LINK);
  systemNotification(title, text, 'double', KAHF_LINK).catch(() => {});
  playSound('chime');
}

/** Zakat : à la première ouverture après la date du rappel. */
function remindZakat(showBanner) {
  const KEY = 'sakina.zakat-done';
  let done;
  try { done = JSON.parse(localStorage.getItem(KEY)) || []; } catch { done = []; }
  const due = zakatDue(done);
  if (!due) return;
  localStorage.setItem(KEY, JSON.stringify([...done, due.id].slice(-6)));
  const [title, text] = zakatMessage(due.soon);
  showBanner(title, text, ZAKAT_LINK);
  systemNotification(title, text, 'double', ZAKAT_LINK).catch(() => {});
  playSound('chime');
}

export function startAlerts(showBanner) {
  startNative(alertFor, nativeSounds);
  if (ANDROID) return; // Android prévient lui-même, app ouverte ou fermée
  const check = () => {
    remindRevision(showBanner);
    remindHadith(showBanner);
    remindKahf(showBanner);
    remindZakat(showBanner);
    if (!settings.place) return;
    let done;
    try { done = JSON.parse(localStorage.getItem(DONE_KEY)) || []; } catch { done = []; }
    const [due] = dueAlerts(Date.now(), done);
    if (!due) return;
    localStorage.setItem(DONE_KEY, JSON.stringify([...done, `${due.prayer.id}-${due.kind}-${due.at}`].slice(-20)));
    if (due.kind === 'time' && ringsAsAlarm(due.at)) return; // l'alarme de l'iPhone s'en charge
    fire(due, showBanner);
  };
  setInterval(check, 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
}
