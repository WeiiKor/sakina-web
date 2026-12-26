// Version native (iPhone / iPad, via Capacitor) : notifications programmées à l'avance, qui sonnent app fermée.
// Dans un navigateur, NATIVE vaut false et rien ici ne s'exécute.

import { settings, getItem, onSave } from './store.js';
import { DAILY_PRAYERS, today, timesFor, mainTime } from './schedule.js';
import { addDays, clock, localToMs } from './prayer-times.js';
import { kahfWeek, KAHF_LINK } from './kahf.js';
import { zakatReminders, zakatMessage, ZAKAT_LINK } from './hawl.js';
import { hadithMessage, HADITH_LINK } from './hadith-day.js';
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

/** Hadith du jour, sur `days` jours. */
function hadithReminders(days, now) {
  if (!settings.hadith.on) return [];
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  return Array.from({ length: days }, (_, n) => dayKey(now + n * 864e5)).flatMap((key) => {
    const message = hadithMessage(key);
    if (!message) return [];
    const [y, m, d] = key.split('-').map(Number);
    return [{ at: localToMs({ y, m, d }, settings.hadith.at, zone), ...message, sound: 'chime', link: HADITH_LINK }];
  });
}

const zakatNotes = (now) => zakatReminders().filter((r) => r.at > now).map((r) => {
  const [title, body] = zakatMessage(r.soon);
  return { at: r.at, title, body, sound: 'chime', link: ZAKAT_LINK };
});

/** ringing : heures déjà annoncées par une alarme.
 * Notifications des 14 prochains jours, puis la zakat : [{ at, title, body, sound, link }]. */
export function planNotifications(alertFor, now = Date.now(), ringing = new Set()) {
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
        if (!ringing.has(at)) list.push({ at, prayer: p.id, title: t(`C’est l’heure de ${p.fr}`), body, sound: alert.sound, link: '#/prieres' });
        if (alert.before) list.push({ at: at - alert.before * 60e3, title: t(`${p.fr} dans ${alert.before} min`), body, sound: alert.sound === 'none' ? 'none' : 'chime', link: '#/prieres' });
      }
    }
    list.push(...kahfReminders(3));
  }
  list.push(...reviseReminders(14, now), ...hadithReminders(14, now));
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

const LOUDNESS = 0.22; // force moyenne visée : certains enregistrements sont quatre fois trop faibles

/** Garde 29 secondes de son, en mono : sans le blanc du début, à un volume égal, avec une fin adoucie. */
export async function shorten(data) {
  const audio = await new OfflineAudioContext(1, RATE, RATE).decodeAudioData(data);
  const context = new OfflineAudioContext(1, Math.ceil(Math.min(audio.duration, SOUND_SECONDS + 30) * RATE), RATE);
  const source = new AudioBufferSourceNode(context, { buffer: audio });
  source.connect(context.destination);
  source.start();
  const all = (await context.startRendering()).getChannelData(0);

  // Début de la voix : premier dixième de seconde qui dépasse un seuil relatif au plus fort du son.
  const step = RATE / 10;
  const levels = Array.from({ length: Math.floor(all.length / step) }, (_, n) => Math.sqrt(all.subarray(n * step, (n + 1) * step).reduce((sum, v) => sum + v * v, 0) / step));
  const loudest = Math.max(...levels, 0);
  const first = Math.max(0, levels.findIndex((v) => v > loudest * 0.12));
  const start = Math.max(0, first * step - step);
  const samples = all.slice(start, start + SOUND_SECONDS * RATE);

  const voiced = levels.slice(first, first + SOUND_SECONDS * 10).filter((v) => v > loudest * 0.12);
  const force = Math.sqrt(voiced.reduce((sum, v) => sum + v * v, 0) / (voiced.length || 1));
  const gain = force ? Math.min(12, Math.max(1, LOUDNESS / force)) : 1;
  const fade = Math.min(samples.length, 2.5 * RATE);
  for (let i = 0; i < samples.length; i++) {
    let v = samples[i] * gain;
    if (Math.abs(v) > 0.7) v = Math.sign(v) * (0.7 + 0.28 * Math.tanh((Math.abs(v) - 0.7) / 0.28)); // arrondit au lieu de saturer
    samples[i] = v * Math.min(1, (samples.length - i) / fade);
  }
  return toWav(samples);
}

const toBase64 = (buffer) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result.split(',')[1]);
  reader.onerror = () => reject(reader.error);
  reader.readAsDataURL(new Blob([buffer]));
});
const fromBase64 = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0)).buffer;

const READY = 'sakina.native-sounds-2'; // 2 : sans blanc au début, plus fort

// Sons livrés dans l'app par tools/inject-web.pl. iOS peut chiffrer Library/Sounds quand le téléphone est verrouillé :
// la notification s'affiche alors sans son. Les fichiers de l'app, eux, restent toujours lisibles.
let bundled = [];
let looking;
const findBundled = () => (looking ??= fetch('sons.json').then((r) => (r.ok ? r.json() : [])).then((list) => { bundled = list; }).catch(() => {}));
const storedName = (id) => `${id}-2.wav`;
const fileName = (id) => (bundled.includes(id) ? `sakina-${id}.wav` : storedName(id));
const storedSounds = () => { try { return JSON.parse(localStorage.getItem(READY)) || []; } catch { return []; } };
const readySounds = () => [...bundled, ...storedSounds()];

/** Rend le nom du fichier son à donner à iOS, en le préparant la première fois. */
async function soundFile(id, sources) {
  const name = fileName(id);
  if (readySounds().includes(id)) return name;
  let data;
  if (id === 'chime') data = await (await fetch(sources.chime())).arrayBuffer();
  else if (sources.adhans[id]) {
    // Passe par iOS et non par la page web, qui n'a pas le droit de lire ce fichier.
    const res = await plugin('CapacitorHttp').request({ method: 'GET', url: sources.adhans[id], responseType: 'arraybuffer', connectTimeout: 15000, readTimeout: 60000 });
    if (res.status !== 200) throw new Error(`HTTP ${res.status}`);
    data = fromBase64(res.data);
  } else data = (await getItem('audio', id)).data;
  const wav = await shorten(data);
  await plugin('Filesystem').writeFile({ path: `Sounds/${name}`, directory: 'LIBRARY', data: await toBase64(wav), recursive: true });
  localStorage.setItem(READY, JSON.stringify([...new Set([...storedSounds(), id])]));
  return name;
}

/* ---------- Programmation ---------- */

let running = false;
let again = false;
let lastPlan = '';
let retryAt = 0; // un son a manqué : on retentera, mais pas à chaque enregistrement

const TEST_ID = 999; // de 990 à 999 : essais, jamais comptés avec les vrais rappels
const isTest = (id) => id >= 990 && id <= 999;
/** Un numéro stable par rappel : le reprogrammer le remplace, sans moment où il n'existe plus. */
const withIds = (plan) => {
  const used = new Set();
  return plan.map((x) => {
    let id = Math.floor(x.at / 60e3) * 10;
    while (used.has(id)) id++;
    used.add(id);
    return { ...x, id };
  });
};

// Son pas encore prêt : le carillon. Son introuvable : iOS joue le sien, jamais une notification muette.
const soundName = (sound) => (sound === 'none' ? {} : { sound: fileName(readySounds().includes(sound) ? sound : 'chime') });

/** Donne le programme à iOS, puis vérifie qu'il l'a bien gardé. */
async function give(plan) {
  const notifications = plugin('LocalNotifications');
  const wanted = withIds(plan);
  const ids = new Set(wanted.map((x) => x.id));
  const waiting = async () => (await notifications.getPending()).notifications.map(({ id }) => id).filter((id) => !isTest(id));
  const stale = (await waiting()).filter((id) => !ids.has(id));
  if (stale.length) await notifications.cancel({ notifications: stale.map((id) => ({ id })) });
  if (!wanted.length) return;
  await notifications.schedule({
    notifications: wanted.map((x) => ({ id: x.id, title: x.title, body: x.body, extra: { link: x.link }, schedule: { at: new Date(x.at), allowWhileIdle: true }, ...soundName(x.sound) })),
  });
  const kept = new Set(await waiting());
  if (wanted.some((x) => x.at > Date.now() + 5000 && !kept.has(x.id))) throw new Error('Rappels non gardés par iOS');
}

/* ---------- Alarmes d'iOS 26 : l'iPhone sonne et la montre est prévenue ---------- */

const ALARM_DAYS = 7;
const RINGING = 'sakina.alarms';
const ringingList = () => { try { return JSON.parse(localStorage.getItem(RINGING)) || []; } catch { return []; } };
/** Cette prière est annoncée par une alarme : l'app ne rejoue pas l'adhan par-dessus. */
export const ringsAsAlarm = (at) => ringingList().includes(at);

const alarmId = (at) => `00000000-0000-4000-8000-${Math.floor(at / 1000).toString(16).padStart(12, '0')}`.toUpperCase();
const hasAlarms = () => NATIVE && !ANDROID && typeof plugin('Sakina')?.setAlarms === 'function';

/** 'unsupported', 'prompt', 'granted' ou 'denied'. */
export const alarmState = async () => (hasAlarms() ? (await plugin('Sakina').alarmState()).state : 'unsupported');
export const requestAlarms = async () => (await plugin('Sakina').requestAlarms()).state;

/** Programme les alarmes et rend les heures qu'iOS a gardées. Le reste passe par les notifications. */
async function setAlarms(alertFor) {
  if (!hasAlarms()) return new Set();
  const now = Date.now();
  const on = DAILY_PRAYERS.some((p) => alertFor(p.id).alarm) && await alarmState() === 'granted';
  const wanted = on ? planNotifications(alertFor, now).filter((x) => x.prayer && alertFor(x.prayer).alarm && x.sound !== 'none' && x.at < now + ALARM_DAYS * 864e5) : [];
  const { kept } = await plugin('Sakina').setAlarms({ alarms: wanted.map((x) => ({ id: alarmId(x.at), at: x.at, title: x.title, sound: soundName(x.sound).sound, stop: t('Arrêter') })) });
  const ids = new Set(kept.map((id) => id.toUpperCase()));
  const times = wanted.map((x) => x.at).filter((at) => ids.has(alarmId(at)));
  // Celles qui viennent de sonner restent connues un moment, pour ne pas rejouer l'adhan à l'ouverture.
  localStorage.setItem(RINGING, JSON.stringify([...ringingList().filter((at) => at <= now && now - at < 36e5), ...times]));
  return new Set(times);
}

/** Alarmes d'abord, puis notifications pour tout ce qu'elles ne couvrent pas. */
async function program(alertFor) {
  const ringing = await setAlarms(alertFor).catch(() => new Set());
  await give(planNotifications(alertFor, Date.now(), ringing));
}

/** Remplace les notifications en attente si le programme a changé. */
export async function syncNotifications(alertFor, sources) {
  if (!NATIVE) return;
  if (running) { again = true; return; }
  running = true;
  try {
    if ((await plugin('LocalNotifications').checkPermissions()).display !== 'granted') return;
    await findBundled();
    const plan = planNotifications(alertFor);
    const signature = JSON.stringify([plan, DAILY_PRAYERS.map((p) => alertFor(p.id).alarm)]);
    if (signature === lastPlan && (!retryAt || Date.now() < retryAt)) return;

    // D'abord les rappels, tout de suite : préparer un adhan est long, et iOS fige l'app dès qu'on la quitte.
    await program(alertFor);
    const missing = [...new Set(['chime', ...plan.map((x) => x.sound)])].filter((id) => id !== 'none' && !readySounds().includes(id));
    let complete = true;
    let prepared = false;
    for (const id of missing) {
      try { await soundFile(id, sources); prepared = true; } catch { complete = false; } // hors ligne : carillon en attendant
    }
    if (prepared) await program(alertFor); // les mêmes, avec leur adhan
    lastPlan = signature;
    retryAt = complete ? 0 : Date.now() + 10 * 60e3;
  } finally {
    running = false;
    if (again) { again = false; syncNotifications(alertFor, sources).catch(() => {}); }
  }
}

/** Ce qu'iOS a vraiment en attente : { allowed, count }. */
export async function nativeStatus() {
  const notifications = plugin('LocalNotifications');
  const allowed = (await notifications.checkPermissions()).display === 'granted';
  const { notifications: list } = await notifications.getPending();
  return { allowed, count: list.filter(({ id }) => !isTest(id)).length };
}

export const TEST_SECONDS = 15;
/** Une vraie notification de prière, dans quelques secondes, à entendre app fermée. */
export async function testNative({ id, fr }, { sound, alarm }, sources) {
  if (ANDROID) { ANDROID.tryLater(id, TEST_SECONDS); return; }
  await findBundled();
  if (sound !== 'none') await soundFile(sound, sources).catch(() => {}); // l'essai doit faire entendre le vrai adhan
  if (alarm && sound !== 'none' && await alarmState() === 'granted') {
    await plugin('Sakina').testAlarm({ alarm: { id: '00000000-0000-4000-8000-FFFFFFFFFFFF', at: Date.now() + TEST_SECONDS * 1000, title: t(`C’est l’heure de ${fr}`), sound: soundName(sound).sound, stop: t('Arrêter') } });
    return;
  }
  await plugin('LocalNotifications').schedule({ notifications: [{
    id: TEST_ID, title: t(`C’est l’heure de ${fr}`), body: settings.place?.name || 'Sakina', extra: { link: '#/prieres' },
    schedule: { at: new Date(Date.now() + TEST_SECONDS * 1000), allowWhileIdle: true }, ...soundName(sound) }] });
}

/** À appeler une fois au démarrage. */
export function startNative(alertFor, sources) {
  if (!NATIVE) return;
  if (ANDROID) {
    startAndroid(alertFor, () => { const now = Date.now(); return [...kahfReminders(9), ...reviseReminders(60, now), ...hadithReminders(60, now), ...zakatNotes(now)].filter((x) => x.at > now); });
    return;
  }
  const open = (link) => { if (typeof link === 'string' && link.startsWith('#/')) window.location.hash = link; };
  plugin('LocalNotifications').addListener('localNotificationActionPerformed', (e) => open(e.notification?.extra?.link));
  const sync = () => syncNotifications(alertFor, sources).catch(() => {});
  let timer;
  onSave(() => { clearTimeout(timer); timer = setTimeout(sync, 300); });
  // En partant aussi : un réglage changé juste avant de verrouiller doit compter.
  document.addEventListener('visibilitychange', () => { clearTimeout(timer); sync(); });
  sync();
}

export async function requestNativePermission(alertFor, sources) {
  if (ANDROID) return androidPermission();
  const { display } = await plugin('LocalNotifications').requestPermissions();
  if (display === 'granted') syncNotifications(alertFor, sources).catch(() => {});
  return display;
}

/** Trois notifications de suite, avec leur son même app ouverte : carillon, adhan choisi, son de l'iPhone. */
export async function checkSounds({ sound }) {
  await findBundled();
  const adhan = sound === 'none' || sound === 'chime' ? 'alafasy-1' : sound;
  const list = [[8, t('Son 1 : carillon'), soundName('chime').sound], [16, t('Son 2 : adhan'), soundName(adhan).sound], [50, t('Son 3 : son de l’iPhone'), 'default']];
  await plugin('LocalNotifications').schedule({ notifications: list.map(([seconds, title, file], i) => ({
    id: 990 + i, title, body: 'Sakina', foreground: true, sound: file, schedule: { at: new Date(Date.now() + seconds * 1000), allowWhileIdle: true } })) });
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
  localStorage.setItem(READY, JSON.stringify(storedSounds().filter((x) => x !== id)));
  plugin('Filesystem').deleteFile({ path: `Sounds/${storedName(id)}`, directory: 'LIBRARY' }).catch(() => {});
}
