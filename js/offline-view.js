// Écoute hors ligne : le bouton d'une sourate et la page de gestion.

import { h, icon, fold, subHead, part, openPanel, closePanel, toast } from './ui.js';
import { settings, save } from './store.js';
import { LOCALE, t } from './i18n.js';
import { surahs } from './quran.js';
import { RECITERS, estimate, savedBytes, usage, onOffline, progressOf, pending, downloadSurahs, cancelSurah, cancelAll, removeSaved } from './offline.js';

export const OFFLINE_LINK = '#/coran/hors-ligne';

const number = (n, digits) => n.toLocaleString(LOCALE, { maximumFractionDigits: digits });
export const size = (bytes) => (bytes >= 1e9 ? `${number(bytes / 1e9, 1)} Go` : bytes >= 1e7 ? `${number(bytes / 1e6, 0)} Mo` : `${number(Math.max(0.1, bytes / 1e6), 1)} Mo`);

const MESSAGES = {
  full: 'Plus assez de place sur l’appareil. Efface des récitations, puis relance.',
  network: 'Téléchargement coupé. Relance-le : il reprendra où il en était.',
};
let told = 0;
onOffline((_, error) => { if (error && Date.now() - told > 2000) { told = Date.now(); toast(MESSAGES[error]); } });

/** Effacer demande une confirmation : retélécharger peut coûter cher en données. */
function confirmRemove(title, bytes, action) {
  openPanel(title, h('p', {}, `Libère ${size(bytes)}. Tu pourras télécharger de nouveau.`),
    h('div', { class: 'panel-foot actions' },
      h('button', { type: 'button', class: 'btn primary', onclick: () => { closePanel(); action(); } }, 'Effacer'),
      h('button', { type: 'button', class: 'btn', onclick: closePanel }, 'Garder')));
}

/** Bouton d'une sourate : poids, avancement, ou déjà là. Rend { box, draw }. */
function surahControl(surah, { short = false } = {}) {
  const box = h('div', { class: 'offline-control' });
  const bar = h('progress', { max: surah.verses, 'aria-label': 'Progression du téléchargement' });
  const text = h('span', { class: 'muted num' });
  let shown = '';
  const draw = () => {
    const bytes = savedBytes(surah.id);
    const job = progressOf(surah.id);
    if (job) { bar.value = job.done; text.textContent = t(job.waiting ? 'En attente' : `${Math.floor((job.done / job.total) * 100)} %`); }
    const state = `${settings.audio.reciter} ${job ? 'job' : bytes}`;
    if (state === shown) return; // pendant un téléchargement, seul l'avancement change : le bouton reste sous le doigt
    shown = state;
    if (job) box.replaceChildren(bar, text, h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Interrompre', onclick: () => cancelSurah(surah.id) }, icon('close')));
    else if (bytes) {
      box.replaceChildren(
        h('span', { class: 'offline-ok' }, icon('check'), short ? size(bytes) : 'Écoute hors ligne'),
        h('button', { type: 'button', class: 'icon-btn', 'aria-label': `Effacer la récitation de ${surah.name}`, onclick: () => confirmRemove(surah.name, bytes, () => removeSaved(settings.audio.reciter, surah.id)) }, icon('close')));
    } else {
      box.replaceChildren(h('button', {
        type: 'button', class: 'btn quiet', 'aria-label': `Télécharger ${surah.name}, environ ${size(estimate(surah.id))}`, onclick: () => downloadSurahs([surah]),
      }, icon('tafsir'), short ? size(estimate(surah.id)) : `Télécharger, environ ${size(estimate(surah.id))}`));
    }
  };
  draw();
  return { box, draw };
}

/** Le bouton seul, sous le titre d'une sourate. */
export function offlineButton(surah) {
  const { box, draw } = surahControl(surah);
  let placed = false;
  const left = new AbortController();
  const refresh = () => { placed ||= box.isConnected; if (placed && !box.isConnected) { off(); left.abort(); } else draw(); };
  const off = onOffline(refresh);
  document.addEventListener('reciter-changed', refresh, { signal: left.signal });
  setTimeout(refresh, 1000);
  return box;
}

/** Gros téléchargement : on annonce le poids avant. */
function confirmMany(title, list) {
  const missing = list.filter((s) => !savedBytes(s.id));
  if (!missing.length) { toast('Tout est déjà sur l’appareil.'); return; }
  const bytes = missing.reduce((n, s) => n + estimate(s.id), 0);
  openPanel(title,
    h('p', {}, `Environ ${size(bytes)} avec ${RECITERS.find(([id]) => id === settings.audio.reciter)[1]}.`),
    h('p', { class: 'muted' }, 'Fais-le de préférence en Wi-Fi et garde l’app ouverte. Si c’est coupé, relance : rien n’est perdu.'),
    h('div', { class: 'panel-foot actions' },
      h('button', { type: 'button', class: 'btn primary', onclick: () => { closePanel(); downloadSurahs(missing); } }, 'Télécharger'),
      h('button', { type: 'button', class: 'btn', onclick: closePanel }, 'Fermer')));
}

export async function offlinePage(root, alive) {
  const all = await surahs();
  if (!alive()) return;

  const reciter = h('select', {
    class: 'field', 'aria-label': 'Récitateur',
    onchange: (e) => { save({ audio: { ...settings.audio, reciter: e.target.value } }); document.dispatchEvent(new Event('reciter-changed')); controls.forEach((x) => x.draw()); drawUsage(); },
  }, RECITERS.map(([id, name]) => h('option', { value: id }, name)));
  reciter.value = settings.audio.reciter;

  const used = h('div', { class: 'card stack' });
  const running = h('div', { class: 'offline-running', role: 'status' });
  let shown = '';
  const drawUsage = () => {
    const now = `${pending()} ${JSON.stringify(settings.recited)}`;
    if (now === shown) return;
    shown = now;
    const rows = Object.entries(usage());
    used.replaceChildren(...(rows.length ? [
      h('p', { class: 'big num' }, size(rows.reduce((n, [, x]) => n + x.bytes, 0))),
      h('ul', { class: 'plain-list' }, rows.map(([id, x]) => { const name = RECITERS.find((r) => r[0] === id)?.[1] || id; return h('li', {},
        h('span', {}, h('strong', {}, name), h('small', { class: 'muted' }, x.count > 1 ? `${x.count} sourates, ${size(x.bytes)}` : `1 sourate, ${size(x.bytes)}`)),
        h('button', { type: 'button', class: 'btn quiet danger', onclick: () => confirmRemove(name, x.bytes, () => removeSaved(id)) }, 'Effacer')); }))]
      : [h('p', { class: 'muted' }, 'Aucune récitation sur l’appareil pour l’instant.')]));
    const n = pending();
    running.hidden = !n;
    running.replaceChildren(h('span', {}, n > 1 ? `${n} sourates en cours` : '1 sourate en cours'), h('button', { type: 'button', class: 'btn quiet', onclick: cancelAll }, 'Tout interrompre'));
  };

  const list = h('ul', { class: 'plain-list offline-list' });
  const controls = all.map((s) => surahControl(s, { short: true }));
  const rows = all.map((s, i) => h('li', {}, h('span', {}, h('strong', {}, `${s.id}. ${s.name}`), h('small', { class: 'muted' }, `${s.verses} versets`)), controls[i].box));
  const draw = (query = '') => { const q = fold(query); list.replaceChildren(...rows.filter((_, i) => !q || String(all[i].id) === q || [all[i].name, all[i].latin, all[i].ar].some((x) => fold(x).includes(q)))); };
  draw();
  drawUsage();
  const off = onOffline((name) => {
    if (!used.isConnected) { off(); return; }
    const i = Number(name.slice(name.lastIndexOf('/') + 1)) - 1;
    if (controls[i]) controls[i].draw(); else controls.forEach((x) => x.draw());
    drawUsage();
  });

  root.replaceChildren(subHead('Écouter hors ligne', '#/coran'), h('div', { class: 'narrow parts' },
    h('div', { class: 'stack' }, h('p', {}, 'Garde les sourates que tu écoutes souvent : elles se lancent ensuite sans internet.'),
      h('div', { class: 'card stack' }, h('h2', {}, 'Récitateur'), reciter, h('p', { class: 'muted' }, 'Chaque voix se télécharge à part.')), running),
    part('Place utilisée', null, used),
    part('Les sourates', null,
      h('div', { class: 'row wrap offline-many' },
        h('button', { type: 'button', class: 'chip', onclick: () => confirmMany('Juz Amma', all.slice(77)) }, 'Juz Amma'),
        h('button', { type: 'button', class: 'chip', onclick: () => confirmMany('Tout le Coran', all) }, 'Tout le Coran')),
      h('input', { type: 'search', class: 'field search', placeholder: 'Nom ou numéro de sourate', 'aria-label': 'Chercher une sourate', oninput: (e) => draw(e.target.value) }),
      h('div', { class: 'card' }, list)),
    h('p', { class: 'muted note' }, t('Enregistrements : everyayah.com.'))));
}
