// Écoute du Coran, verset par verset (enregistrements d'everyayah.com), avec une barre de lecture en bas d'écran.

import { h, icon, openPanel, toast, segmented } from './ui.js';
import { settings, save } from './store.js';
import { ANDROID, onAndroid } from './android.js';
import { t } from './i18n.js';

export const RECITERS = [
  ['Alafasy_128kbps', 'Mishary Alafasy'],
  ['Husary_128kbps', 'Mahmoud Khalil al-Husary'],
  ['Husary_Muallim_128kbps', 'Al-Husary, version enseignement'],
  ['Minshawy_Murattal_128kbps', 'Mohamed Siddiq al-Minshawi'],
  ['Abdul_Basit_Murattal_192kbps', 'Abdul Basit Abdus-Samad'],
  ['Abdurrahmaan_As-Sudais_192kbps', 'Abdurrahman as-Sudais'],
  ['Saood_ash-Shuraym_128kbps', 'Saud ash-Shuraim'],
  ['MaherAlMuaiqly128kbps', 'Maher al-Muaiqly'],
  ['Ghamadi_40kbps', 'Saad al-Ghamidi'],
  ['Yasser_Ad-Dussary_128kbps', 'Yasser ad-Dussary'],
  ['Ahmed_ibn_Ali_al-Ajamy_128kbps_ketaballah.net', 'Ahmed al-Ajmi'],
];

const audio = new Audio();
const preload = new Audio();
let track = null; // { surah, from, to, ayah, loop, round }
let bar = null;

const pad = (n) => String(n).padStart(3, '0');
const urlOf = (surah, ayah) => `https://everyayah.com/data/${settings.audio.reciter}/${pad(surah)}${pad(ayah)}.mp3`;

export const isPlaying = (surah, ayah) => Boolean(track && !audio.paused && track.surah.id === surah && track.ayah === ayah);

function mark() {
  document.querySelectorAll('.verse.playing').forEach((el) => el.classList.remove('playing'));
  if (!track) return;
  const el = document.querySelector(`.reader[data-surah="${track.surah.id}"] #v${track.ayah}`);
  if (!el) return;
  el.classList.add('playing');
  const { top, bottom } = el.getBoundingClientRect();
  if (!audio.paused && (top < 90 || bottom > innerHeight - 150)) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function draw() {
  // Sur Android, l'écoute continue écran éteint grâce à une notification de lecture.
  ANDROID?.listening(track && !audio.paused ? t(`${track.surah.name}, verset ${track.ayah}`) : '');
  document.body.classList.toggle('has-player', Boolean(track));
  if (!track) { bar?.remove(); bar = null; mark(); return; }
  if (!bar) { bar = h('div', { id: 'player', role: 'region', 'aria-label': 'Écoute du Coran' }); document.body.append(bar); }
  const button = (name, label, onclick) => h('button', { type: 'button', class: 'icon-btn', 'aria-label': label, onclick }, icon(name));
  bar.replaceChildren(
    h('button', { type: 'button', class: 'player-info', 'aria-label': 'Réglages de l’écoute', onclick: openAudioSettings },
      h('strong', {}, `${track.surah.name}, verset ${track.ayah}`),
      h('span', {}, RECITERS.find(([id]) => id === settings.audio.reciter)?.[1])),
    button('back', 'Verset précédent', () => move(-1)),
    button(audio.paused ? 'play' : 'pause', audio.paused ? 'Reprendre' : 'Pause', toggle),
    button('next', 'Verset suivant', () => move(1)),
    button('close', 'Arrêter l’écoute', stopRecitation));
  mark();
}

async function load() {
  audio.src = urlOf(track.surah.id, track.ayah);
  audio.playbackRate = settings.audio.speed;
  audio.defaultPlaybackRate = settings.audio.speed;
  if ('mediaSession' in navigator) {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: `${track.surah.name} ${track.ayah}`,
      artist: RECITERS.find(([id]) => id === settings.audio.reciter)?.[1],
      album: 'Sakina',
    });
  }
  if (track.ayah < track.to) preload.src = urlOf(track.surah.id, track.ayah + 1);
  try { await audio.play(); } catch (e) {
    if (e.name === 'NotAllowedError' || e.name === 'AbortError') { draw(); return; }
    toast('Écoute impossible. Vérifie la connexion.');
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

export function stopRecitation() {
  audio.pause();
  track = null;
  draw();
}

export function pauseRecitation() { if (track && !audio.paused) audio.pause(); }

function toggle() { if (audio.paused) audio.play().catch(() => load()); else audio.pause(); }

function move(step) {
  const ayah = track.ayah + step;
  if (ayah < 1 || ayah > track.surah.verses) return;
  if (ayah > track.to) track.to = track.surah.verses;
  if (ayah < track.from) track.from = ayah;
  Object.assign(track, { ayah, round: 1 });
  load();
}

audio.addEventListener('play', draw);
audio.addEventListener('pause', draw);
audio.addEventListener('ended', () => {
  if (!track) return;
  if (settings.audio.repeat === 0 || track.round < settings.audio.repeat) { track.round++; audio.currentTime = 0; audio.play(); return; }
  track.round = 1;
  if (track.ayah < track.to) track.ayah++;
  else if (track.loop) track.ayah = track.from;
  else { stopRecitation(); return; }
  load();
});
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
    onchange: (e) => { set({ reciter: e.target.value }); if (track) load(); },
  }, RECITERS.map(([id, name]) => h('option', { value: id }, name)));
  reciter.value = settings.audio.reciter;
  openPanel('Écoute',
    h('section', { class: 'stack' }, h('h3', {}, 'Récitateur'), reciter),
    h('section', { class: 'stack' }, h('h3', {}, 'Vitesse'),
      segmented('Vitesse', [[0.5, '×0,5'], [0.75, '×0,75'], [1, '×1'], [1.25, '×1,25'], [1.5, '×1,5']], settings.audio.speed, (speed) => {
        set({ speed }); audio.playbackRate = speed; audio.defaultPlaybackRate = speed;
      })),
    h('section', { class: 'stack' }, h('h3', {}, 'Répéter chaque verset'),
      segmented('Répéter chaque verset', [[1, '×1'], [2, '×2'], [3, '×3'], [5, '×5'], [10, '×10'], [0, 'En boucle']], settings.audio.repeat, (repeat) => set({ repeat })),
      h('p', { class: 'muted note' }, 'En boucle : le verset se répète jusqu\u2019à ce que tu l\u2019arrêtes ou passes au suivant.')),
    h('p', { class: 'muted note' }, 'L’écoute demande une connexion. Enregistrements : everyayah.com.'));
}

onAndroid('listen', () => { if (track && !audio.paused) audio.pause(); });
