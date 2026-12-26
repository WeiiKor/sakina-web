// Écoute à voix haute, avec une barre de lecture en bas d'écran : Coran verset par verset (everyayah.com),
// invocations (hisnmuslim.com) et exemples de tajwid (extraits de récitation, verses.quran.com).

import { h, icon, openPanel, closePanel, toast, segmented } from './ui.js';
import { settings, save } from './store.js';
import { ANDROID, onAndroid } from './android.js';
import { t } from './i18n.js';
import { RECITERS, urlOf, savedAyah, savedBytes } from './offline.js';

const audio = new Audio();
const preload = new Audio();
// Coran : { surah, from, to, ayah, loop, round }. Liste : { items, at, round, by }, où chaque élément est
// { title, url, mark, clip } : mark = identifiant de l'élément à éclairer, clip = [début, fin] en ms (fin 0 : jusqu'au bout).
let track = null;
let bar = null;
let clipEnd = 0;
let clipTimer = 0;

const reciterName = () => RECITERS.find(([id]) => id === settings.audio.reciter)?.[1];

/** Ce qui se joue : titre, voix, adresse et extrait. */
const current = () => (track.items ? { by: track.by, ...track.items[track.at] }
  : { title: `${track.surah.name}, verset ${track.ayah}`, by: reciterName(), url: urlOf(track.surah.id, track.ayah) });
const upcomingUrl = () => (track.items ? track.items[track.at + 1]?.url : track.ayah < track.to ? urlOf(track.surah.id, track.ayah + 1) : null);

export const isPlaying = (surah, ayah) => Boolean(track?.surah && !audio.paused && track.surah.id === surah && track.ayah === ayah);
/** Vrai si cet élément d'une liste est en cours, même en pause. */
export const isCurrent = (id) => Boolean(track?.items && track.items[track.at].mark === id);

// Versets gardés sur l'appareil : le suivant est prêt d'avance, pour enchaîner sans blanc et écran éteint.
const ready = new Map(); // « récitateur/sourate/verset » → adresse locale
const nameOf = (surah, ayah) => `${settings.audio.reciter}/${surah}/${ayah}`;
async function prepare(surah, ayah) {
  const name = nameOf(surah, ayah);
  if (ready.has(name)) return ready.get(name);
  const blob = await savedAyah(surah, ayah);
  if (!blob) return null;
  if (!ready.has(name)) ready.set(name, URL.createObjectURL(blob));
  while (ready.size > 4) { const [old, url] = ready.entries().next().value; URL.revokeObjectURL(url); ready.delete(old); }
  return ready.get(name);
}

/** Prépare le début d'une sourate gardée : elle part dès le premier toucher. */
export const warm = (surah) => { if (savedBytes(surah)) prepare(surah, 1).catch(() => {}); };

function mark() {
  document.querySelectorAll('.playing').forEach((el) => el.classList.remove('playing'));
  if (!track) return;
  const el = track.items ? document.getElementById(track.items[track.at].mark)
    : document.querySelector(`.reader[data-surah="${track.surah.id}"] #v${track.ayah}`);
  if (!el) return;
  el.classList.add('playing');
  const { top, bottom } = el.getBoundingClientRect();
  if (!audio.paused && (top < 90 || bottom > innerHeight - 150)) el.scrollIntoView({ behavior: 'smooth', block: el.offsetHeight > innerHeight - 260 ? 'start' : 'center' });
}

function draw() {
  // Sur Android, l'écoute continue écran éteint grâce à une notification de lecture.
  ANDROID?.listening(track && !audio.paused ? t(current().title) : '');
  document.body.classList.toggle('has-player', Boolean(track));
  document.dispatchEvent(new Event('player-changed'));
  if (!track) { bar?.remove(); bar = null; mark(); return; }
  if (!bar) { bar = h('div', { id: 'player', role: 'region', 'aria-label': 'Écoute' }); document.body.append(bar); }
  const { title, by } = current();
  const single = track.items?.length === 1;
  const button = (name, label, onclick) => h('button', { type: 'button', class: 'icon-btn', 'aria-label': label, onclick }, icon(name));
  bar.replaceChildren(
    h('button', { type: 'button', class: 'player-info', 'aria-label': 'Réglages de l’écoute', onclick: openAudioSettings },
      h('strong', {}, title), h('span', {}, by)),
    single ? '' : button('back', 'Précédent', () => move(-1)),
    button(audio.paused ? 'play' : 'pause', audio.paused ? 'Reprendre' : 'Pause', toggle),
    single ? '' : button('next', 'Suivant', () => move(1)),
    button('close', 'Arrêter l’écoute', stopRecitation));
  mark();
}

let turn = 0;
async function load() {
  clearTimeout(clipTimer);
  const mine = ++turn;
  const { title, by, clip } = current();
  let { url } = current();
  if (track.surah && savedBytes(track.surah.id)) {
    const { surah, ayah } = track;
    const name = nameOf(surah.id, ayah);
    if (!ready.has(name)) { audio.pause(); await prepare(surah.id, ayah); if (mine !== turn || !track) return; }
    url = ready.get(name) || url;
    if (ayah < surah.verses) setTimeout(() => prepare(surah.id, ayah + 1).catch(() => {}), 200);
  }
  clipEnd = clip?.[1] ? clip[1] / 1000 : 0;
  audio.src = clip ? `${url}#t=${clip[0] / 1000}${clipEnd ? `,${clipEnd}` : ''}` : url;
  audio.playbackRate = settings.audio.speed;
  audio.defaultPlaybackRate = settings.audio.speed;
  if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: t(title), artist: by, album: 'Sakina' });
  const after = upcomingUrl();
  if (after && after !== url && !(track.surah && savedBytes(track.surah.id))) preload.src = after;
  try { await audio.play(); } catch (e) {
    if (e.name === 'NotAllowedError' || e.name === 'AbortError') { draw(); return; }
    if (mine !== turn) return;
    toast(track?.surah ? 'Écoute impossible sans connexion. Télécharge la sourate pour l’écouter hors ligne.' : 'Écoute impossible. Vérifie la connexion.');
    stopRecitation();
    return;
  }
  draw();
}

/** Lance l'écoute de `from` à `to` ; loop rejoue la plage sans fin (mémorisation). */
export function recite(surah, from, to = surah.verses, loop = false) {
  document.dispatchEvent(new Event('recitation-start'));
  track = { surah, from, to, ayah: from, loop, round: 1 };
  load();
}

/** Lance une liste d'enregistrements à partir de l'élément `at`. */
export function playList(items, at = 0, by = '') {
  document.dispatchEvent(new Event('recitation-start'));
  track = { items, at, by, round: 1 };
  load();
}

export function stopRecitation() {
  clearTimeout(clipTimer);
  audio.pause();
  track = null;
  draw();
}

export function pauseRecitation() { if (track && !audio.paused) audio.pause(); }

export function toggle() { if (audio.paused) { if (clipEnd && audio.currentTime >= clipEnd - 0.12) load(); else audio.play().catch(() => load()); } else audio.pause(); }

function move(step) {
  if (track.items) {
    const at = track.at + step;
    if (!track.items[at]) return;
    Object.assign(track, { at, round: 1 });
  } else {
    const ayah = track.ayah + step;
    if (ayah < 1 || ayah > track.surah.verses) return;
    if (ayah > track.to) track.to = track.surah.verses;
    if (ayah < track.from) track.from = ayah;
    Object.assign(track, { ayah, round: 1 });
  }
  load();
}

/** Un passage vient de finir : répétition, suivant, ou fin. */
function finished() {
  if (!track) return;
  if (settings.audio.repeat === 0 || track.round < settings.audio.repeat) {
    track.round++;
    if (track.items) load(); else { audio.currentTime = 0; audio.play(); }
    return;
  }
  track.round = 1;
  if (track.items) {
    if (track.at === track.items.length - 1) { stopRecitation(); return; }
    track.at++;
  } else if (track.ayah < track.to) track.ayah++;
  else if (track.loop) track.ayah = track.from;
  else { stopRecitation(); return; }
  load();
}

// Fin d'un extrait : une minuterie, car le navigateur ne donne la position que quatre fois par seconde.
function watchClip() {
  clearTimeout(clipTimer);
  if (!clipEnd || audio.paused) return;
  const left = ((clipEnd - audio.currentTime) / audio.playbackRate) * 1000;
  clipTimer = setTimeout(() => {
    if (audio.paused && audio.currentTime < clipEnd - 0.12) return;
    if (audio.currentTime < clipEnd - 0.12) { watchClip(); return; }
    audio.pause();
    clipTimer = setTimeout(finished, 450); // un souffle entre deux exemples
  }, Math.max(0, left));
}
audio.addEventListener('playing', watchClip);
audio.addEventListener('ratechange', watchClip);
audio.addEventListener('play', draw);
audio.addEventListener('pause', draw);
audio.addEventListener('ended', finished);
if ('mediaSession' in navigator) {
  const on = (name, fn) => { try { navigator.mediaSession.setActionHandler(name, fn); } catch { /* action non gérée */ } };
  on('play', () => track && toggle());
  on('pause', () => audio.pause());
  on('nexttrack', () => track && move(1));
  on('previoustrack', () => track && move(-1));
}
addEventListener('hashchange', () => setTimeout(mark, 1200));

export function openAudioSettings() {
  const set = (patch) => save({ audio: { ...settings.audio, ...patch } });
  const reciter = h('select', {
    class: 'field', 'aria-label': 'Récitateur',
    onchange: (e) => { set({ reciter: e.target.value }); document.dispatchEvent(new Event('reciter-changed')); if (track?.surah) load(); },
  }, RECITERS.map(([id, name]) => h('option', { value: id }, name)));
  reciter.value = settings.audio.reciter;
  const quran = !track?.items;
  const label = quran ? 'Répéter chaque verset' : 'Répéter chaque passage';
  openPanel('Écoute',
    quran && h('section', { class: 'stack' }, h('h3', {}, 'Récitateur'), reciter,
      h('a', { class: 'btn quiet', href: '#/coran/hors-ligne', onclick: closePanel }, icon('tafsir'), 'Écouter hors ligne')),
    h('section', { class: 'stack' }, h('h3', {}, 'Vitesse'),
      segmented('Vitesse', [[0.5, '×0,5'], [0.75, '×0,75'], [1, '×1'], [1.25, '×1,25'], [1.5, '×1,5']], settings.audio.speed, (speed) => {
        set({ speed }); audio.playbackRate = speed; audio.defaultPlaybackRate = speed;
      })),
    h('section', { class: 'stack' }, h('h3', {}, label),
      segmented(label, [[1, '×1'], [2, '×2'], [3, '×3'], [5, '×5'], [10, '×10'], [0, 'En boucle']], settings.audio.repeat, (repeat) => set({ repeat })),
      quran && h('p', { class: 'muted note' }, 'En boucle : le verset se répète jusqu\u2019à ce que tu l\u2019arrêtes ou passes au suivant.')),
    h('p', { class: 'muted note' }, quran ? 'L’écoute demande une connexion, sauf pour les sourates téléchargées. Enregistrements : everyayah.com.' : 'L’écoute demande une connexion. Enregistrements : hisnmuslim.com et quran.com.'));
}

onAndroid('listen', () => { if (track && !audio.paused) audio.pause(); });
