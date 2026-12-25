// Version native (iPhone / iPad, via Capacitor) : notifications programmées à l'avance, qui sonnent app fermée.
// Dans un navigateur, NATIVE vaut false et rien ici ne s'exécute.

import { settings, getItem, onSave } from './store.js';
import { DAILY_PRAYERS, today, timesFor, mainTime } from './schedule.js';
import { addDays, clock, localToMs } from './prayer-times.js';
import { kahfWeek, KAHF_LINK } from './kahf.js';
import { zakatReminders, zakatMessage, ZAKAT_LINK } from './hawl.js';
import { dayKey } from './progress.js';
import { t } from './i18n.js';
import { ANDROID, startAndroid, androidPermission } from './android.js';

export const NATIVE = Boolean(ANDROID || window.Capacitor?.isNativePlatform?.());
const plugin = (name) => window.Capacitor.Plugins[name];

const MAX = 64;          // iOS ne garde pas plus de notifications en attente par app
const SOUND_SECONDS = 29; // au-delà de 30 s, iOS joue le son par défaut
const RATE = 22050;

/* ---------- Ce qu'il faut programmer ---------- */

/** Al-Kahf, sur `weeks` semaines. */
function kahfReminders(weeks) {
  if (!settings.place) return [];
  return Array.from({ length: weeks }, (_, offset) => kahfWeek(offset)).filter((week) => settings.kahf.read !== week.key)
    .flatMap((week) => ['evening', 'morning'].filter((part) => settings.kahf[part] && week[part]).map((part) => ({
      at: week[part] + settings.kahf.delay * 60e3, title: t('Lire la sourate Al-Kahf'), body: t(part === 'evening' ? 'C’est la nuit du vendredi' : 'C’est vendredi'), sound: 'chime', link: KAHF_LINK })));
}

/** Révision du Coran, sur `days` jours. */
function reviseReminders(days, now) {
  if (!settings.reviseAt) return [];
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  return Array.from({ length: days }, (_, n) => dayKey(now + n * 864e5)).flatMap((key) => {
    const count = Object.values(settings.known).filter((k) => k.due <= key).length;
    if (!count) return [];
    const [y, m, d] = key.split('-').map(Number);
    return [{ at: localToMs({ y, m, d }, settings.reviseAt, zone), title: t('Réviser le Coran'), body: t(`${count} sourate${count > 1 ? 's' : ''} à réviser aujourd’hui`), sound: 'chime', link: '#/coran/revision' }];
  });
}

const zakatNotes = (now) => zakatReminders().filter((r) => r.at > now).map((r) => {
  const [title, body] = zakatMessage(r.soon);
  return { at: r.at, title, body, sound: 'chime', link: ZAKAT_LINK };
});

/** Notifications des 14 prochains jours, puis la zakat : [{ at, title, body, sound, link }]. */
export function planNotifications(alertFor, now = Date.now()) {
  const list = [];
  if (settings.place) {
    const { tz, name } = settings.place;
    for (let n = 0; n < 14; n++) {
      const times = timesFor(addDays(today(), n));
      for (const p of DAILY_PRAYERS) {
        const alert = alertFor(p.id);
        const at = mainTime(times, p.id);
        if (!alert.on || !at) continue;
        const body = `${name}, ${clock(at, tz)}`;
        list.push({ at, title: t(`C’est l’heure de ${p.fr}`), body, sound: alert.sound, link: '#/prieres' });
        if (alert.before) list.push({ at: at - alert.before * 60e3, title: t(`${p.fr} dans ${alert.before} min`), body, sound: alert.sound === 'none' ? 'none' : 'chime', link: '#/prieres' });
      }
    }
    list.push(...kahfReminders(3));
  }
  list.push(...reviseReminders(14, now));
  const future = list.filter((x) => x.at > now).sort((a, b) => a.at - b.at);
  // Places réservées : la zakat est trop lointaine pour rivaliser avec les prières.
  const zakat = zakatNotes(now);
  const room = MAX - zakat.length;
  if (future.length <= room) return [...future, ...zakat];
  // iOS s'arrête à 64 : la dernière invite à rouvrir l'app, ce qui programme la suite.
  const kept = future.slice(0, room - 1);
  return [...kept, { at: kept.at(-1).at + 60e3, title: t('Ouvre Sakina pour garder tes rappels'), body: t('L’iPhone limite le nombre de rappels programmés à l’avance.'), sound: 'chime', link: '#/prieres' }, ...zakat];
}

/* ---------- Sons : 29 secondes au format WAV, dans Library/Sounds ---------- */

function toWav(samples) {
  const view = new DataView(new ArrayBuffer(44 + samples.length * 2));
  const text = (at, s) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  text(0, 'RIFF'); view.setUint32(4, 36 + samples.length * 2, true); text(8, 'WAVEfmt ');
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
  view.setUint32(24, RATE, true); view.setUint32(28, RATE * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true);
  text(36, 'data'); view.setUint32(40, samples.length * 2, true);
  samples.forEach((s, i) => view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s)) * 32767, true));
  return view.buffer;
}

/** Garde le début du son, en mono, avec une fin adoucie. */
export async function shorten(data) {
  const decoder = new OfflineAudioContext(1, RATE, RATE);
  const audio = await decoder.decodeAudioData(data);
  const seconds = Math.min(SOUND_SECONDS, audio.duration);
  const context = new OfflineAudioContext(1, Math.floor(seconds * RATE), RATE);
  const source = new AudioBufferSourceNode(context, { buffer: audio });
  const gain = new GainNode(context);
  gain.gain.setValueAtTime(1, Math.max(0, seconds - 2.5));
  gain.gain.linearRampToValueAtTime(0, seconds);
  source.connect(gain).connect(context.destination);
  source.start();
  return toWav((await context.startRendering()).getChannelData(0));
}

const toBase64 = (buffer) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result.split(',')[1]);
  reader.onerror = () => reject(reader.error);
  reader.readAsDataURL(new Blob([buffer]));
});
const fromBase64 = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0)).buffer;

const READY = 'sakina.native-sounds';
const readySounds = () => { try { return JSON.parse(localStorage.getItem(READY)) || []; } catch { return []; } };

/** Rend le nom du fichier son à donner à iOS, en le préparant la première fois. */
async function soundFile(id, sources) {
  const name = `${id}.wav`;
  if (readySounds().includes(id)) return name;
  let data;
  if (id === 'chime') data = await (await fetch(sources.chime())).arrayBuffer();
  else if (sources.adhans[id]) {
    // Passe par iOS et non par la page web, qui n'a pas le droit de lire ce fichier.
    const res = await plugin('CapacitorHttp').request({ method: 'GET', url: sources.adhans[id], responseType: 'arraybuffer' });
    if (res.status !== 200) throw new Error(`HTTP ${res.status}`);
    data = fromBase64(res.data);
  } else data = (await getItem('audio', id)).data;
  const wav = await shorten(data);
  await plugin('Filesystem').writeFile({ path: `Sounds/${name}`, directory: 'LIBRARY', data: await toBase64(wav), recursive: true });
  localStorage.setItem(READY, JSON.stringify([...new Set([...readySounds(), id])]));
  return name;
}

/* ---------- Programmation ---------- */

let running = false;
let again = false;
let lastPlan = '';
let retryAt = 0; // un son a manqué : on retentera, mais pas à chaque enregistrement

/** Remplace les notifications en attente si le programme a changé. */
export async function syncNotifications(alertFor, sources) {
  if (!NATIVE) return;
  if (running) { again = true; return; }
  running = true;
  try {
    const notifications = plugin('LocalNotifications');
    if ((await notifications.checkPermissions()).display !== 'granted') return;
    const plan = planNotifications(alertFor);
    const signature = JSON.stringify(plan);
    if (signature === lastPlan && (!retryAt || Date.now() < retryAt)) return;

    const files = {};
    let complete = true;
    for (const id of new Set(['chime', ...plan.map((x) => x.sound)])) {
      if (id === 'none') continue;
      try { files[id] = await soundFile(id, sources); } catch { complete = false; } // hors ligne : carillon en attendant
    }
    const pending = (await notifications.getPending()).notifications.map(({ id }) => ({ id }));
    if (pending.length) await notifications.cancel({ notifications: pending });
    if (plan.length) {
      await notifications.schedule({
        notifications: plan.map((x, i) => ({
          id: i + 1, title: x.title, body: x.body, extra: { link: x.link }, schedule: { at: new Date(x.at), allowWhileIdle: true },
          ...(x.sound === 'none' ? {} : { sound: files[x.sound] || files.chime }),
        })),
      });
    }
    lastPlan = signature;
    retryAt = complete ? 0 : Date.now() + 10 * 60e3;
  } finally {
    running = false;
    if (again) { again = false; syncNotifications(alertFor, sources); }
  }
}

/** À appeler une fois au démarrage. */
export function startNative(alertFor, sources) {
  if (!NATIVE) return;
  if (ANDROID) {
    startAndroid(alertFor, () => { const now = Date.now(); return [...kahfReminders(9), ...reviseReminders(60, now), ...zakatNotes(now)].filter((x) => x.at > now); });
    return;
  }
  const open = (link) => { if (typeof link === 'string' && link.startsWith('#/')) window.location.hash = link; };
  plugin('LocalNotifications').addListener('localNotificationActionPerformed', (e) => open(e.notification?.extra?.link));
  const sync = () => syncNotifications(alertFor, sources).catch(() => {});
  let timer;
  onSave(() => { clearTimeout(timer); timer = setTimeout(sync, 1500); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); });
  sync();
}

export async function requestNativePermission(alertFor, sources) {
  if (ANDROID) return androidPermission();
  const { display } = await plugin('LocalNotifications').requestPermissions();
  if (display === 'granted') syncNotifications(alertFor, sources).catch(() => {});
  return display;
}

/** Position par iOS : une seule demande d'autorisation, au nom de l'app. */
export async function nativePosition(maximumAge) {
  const { coords } = await plugin('Geolocation').getCurrentPosition({ enableHighAccuracy: false, timeout: 15000, maximumAge });
  return coords;
}

/** Oublie un son supprimé ou à refaire. */
export function forgetSound(id) {
  if (!NATIVE) return;
  if (ANDROID) { ANDROID.forgetSound(id); return; }
  localStorage.setItem(READY, JSON.stringify(readySounds().filter((x) => x !== id)));
  plugin('Filesystem').deleteFile({ path: `Sounds/${id}.wav`, directory: 'LIBRARY' }).catch(() => {});
}
