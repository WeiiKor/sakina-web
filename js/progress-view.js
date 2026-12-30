// Pages rattachées au Coran : favoris, objectif de lecture, révision verset par verset.

import { h, ar, icon, menu, subHead, openPanel, closePanel, toast, undoable, segmented, loading, failure, fetchJSON, numbered } from './ui.js';
import { settings, save } from './store.js';
import { LANG, LOCALE, own } from './i18n.js';
import { surahs, getSurah } from './quran.js';
import { recite } from './recitation.js';
import { revisionPage } from './revision-view.js';
import { dueSurahs } from './revision.js';
import { kahfPage } from './kahf.js';
import { offlinePage } from './offline-view.js';
import { quizPage } from './quiz-view.js';
import { plain } from './quiz.js';
import { momentChapter, momentOf } from './moments.js';
import {
  PAGES, favorite, setFavorite, pages, pageOf, startKhatm, stopKhatm, khatmToday, stoppedAt, stopAt, verseAfter, endOfPage, versesBetween,
  addToHifz, removeFromHifz, dueToday, review, hifzSummary,
} from './progress.js';

const pageHead = subHead;
const verses = (n) => `${n} verset${n > 1 ? 's' : ''}`;

/* ---------- Favoris ---------- */

function openNote(id, refresh) {
  const area = h('textarea', { class: 'field', rows: 5, 'aria-label': 'Note personnelle', placeholder: 'Note personnelle' });
  area.value = favorite(id)?.note || '';
  // Une note commencée n'est jamais perdue, même si l'on ferme sans « Enregistrer ».
  area.addEventListener('input', () => { if (favorite(id)) setFavorite(id, { ...favorite(id), note: area.value }); });
  openPanel('Favori', area,
    h('div', { class: 'row wrap' },
      h('button', { type: 'button', class: 'btn primary', onclick: () => { setFavorite(id, { ...favorite(id), note: area.value.trim() }); closePanel(); refresh(); } }, 'Enregistrer'),
      h('button', { type: 'button', class: 'btn quiet danger', onclick: () => { closePanel(); undoable('Retiré des favoris.', ['favorites'], () => { setFavorite(id, null); refresh(); }, refresh); } }, 'Retirer des favoris')));
}

/** Étoile : un toucher ajoute, un second ouvre la note. */
export function starButton(id) {
  const button = h('button', {
    type: 'button', class: 'icon-btn star',
    onclick: () => {
      if (favorite(id)) { openNote(id, draw); return; }
      setFavorite(id, { note: '', at: Date.now() });
      draw();
      toast('Ajouté aux favoris. Touche encore l’étoile pour écrire une note.');
    },
  });
  const draw = () => {
    const on = Boolean(favorite(id));
    button.classList.toggle('on', on);
    button.replaceChildren(icon(on ? 'starOn' : 'star'));
    button.setAttribute('aria-pressed', String(on));
  };
  draw();
  button.setAttribute('aria-label', '★');
  return button;
}

/** Favoris d'une seule rubrique : 'v' = versets, 'd' = invocations. */
async function favoritesPage(root, alive, only = 'v') {
  const [all, book] = await Promise.all([surahs(), fetchJSON('data/adhkar.json')]);
  const ids = Object.keys(settings.favorites).filter((id) => id.startsWith(only)).sort((a, b) => settings.favorites[b].at - settings.favorites[a].at);
  const items = await Promise.all(ids.map(async (id) => {
    const [kind, ref] = id.split('/');
    const [a, b] = ref.split(':').map(Number);
    if (kind === 'v') {
      const verse = (await getSurah(a))[b - 1];
      return { id, href: `#/coran/${a}/${b}`, title: `${all[a - 1].name}, verset ${b}`, arabic: plain(verse), meaning: verse.meaning };
    }
    const moment = a === 1 && momentOf(b);
    const chapter = moment ? momentChapter(book[0], moment) : book[a - 1];
    const item = moment ? chapter.items.find((x) => x.rank === b) : chapter.items[b - 1];
    return { id, href: `#/adhkar/${chapter.id}`, title: own(chapter), arabic: numbered(item.ar), meaning: LANG === 'ar' ? '' : own(item) };
  }));
  if (!alive()) return;
  const draw = () => root.replaceChildren(pageHead(only === 'v' ? 'Versets favoris' : 'Invocations favorites', only === 'v' ? '#/coran' : '#/adhkar'),
    items.some((x) => favorite(x.id))
      ? h('ul', { class: 'cards' }, items.filter((x) => favorite(x.id)).map((x) => h('li', { class: 'card' },
        h('a', { class: 'card-title', href: x.href }, x.title),
        h('p', { class: 'dhikr-ar clamp', lang: 'ar', dir: 'rtl' }, x.arabic),
        x.meaning && h('p', { class: 'clamp' }, x.meaning),
        favorite(x.id).note && h('blockquote', {}, favorite(x.id).note),
        h('div', { class: 'row wrap' },
          h('button', { type: 'button', class: 'btn quiet', onclick: () => openNote(x.id, draw) }, favorite(x.id).note ? 'Modifier la note' : 'Ajouter une note'),
          h('button', { type: 'button', class: 'btn quiet', onclick: () => undoable('Retiré des favoris.', ['favorites'], () => { setFavorite(x.id, null); draw(); }, draw) }, 'Retirer')))))
      : h('p', { class: 'state' }, only === 'v' ? 'Aucun favori. Touche l’étoile sous un verset pour le garder ici.' : 'Aucun favori. Touche l’étoile sous une invocation pour la garder ici.'));
  draw();
}

/* ---------- Objectif de lecture ---------- */

async function khatmPage(root, alive) {
  const [starts, all] = await Promise.all([pages(), surahs()]);
  if (!alive()) return;
  const name = ([s, a]) => `${all[s - 1].name}, verset ${a}`;
  const link = ([s, a]) => `#/coran/${s}/${a}`;

  const draw = () => {
    const plan = khatmToday();
    if (!plan) {
      let days = 30;
      const from = h('input', { type: 'number', class: 'field short', min: 1, max: PAGES, value: 1, 'aria-label': 'Page de départ' });
      root.replaceChildren(pageHead('Objectif de lecture', '#/coran'), h('div', { class: 'narrow stack' },
        h('p', {}, 'Choisis en combien de temps tu veux finir le Coran. L’app calcule les pages de chaque jour et s’adapte si tu prends de l’avance ou du retard.'),
        segmented('Durée', [[10, '10 jours'], [30, '30 jours'], [60, '60 jours'], [90, '90 jours'], [365, '1 an']], days, (v) => { days = v; }),
        h('label', { class: 'setting' }, h('span', {}, 'Page de départ'), from),
        h('button', { type: 'button', class: 'btn primary', onclick: () => { startKhatm(days, Math.min(PAGES, Math.max(1, Number(from.value) || 1))); draw(); } }, 'Commencer')));
      return;
    }
    const finished = plan.done >= PAGES;
    const at = stoppedAt(starts, all);
    const next = at ? verseAfter(at, all) : [1, 1];
    const goal = endOfPage(plan.to, starts, all);
    const left = versesBetween(at, goal, all);
    // Verset affiché en dernier dans le Coran : proposé s'il est un peu plus loin que l'arrêt noté.
    const seen = settings.lastRead && [settings.lastRead.surah, settings.lastRead.ayah];
    const ahead = seen ? versesBetween(at, seen, all) : 0;

    root.replaceChildren(pageHead('Objectif de lecture', '#/coran'), h('div', { class: 'narrow stack' },
      finished ? h('p', { class: 'state' }, 'Lecture complète terminée. Qu’Allah l’accepte.')
        : h('div', { class: 'card stack' },
          h('p', { class: 'muted' }, at ? 'Tu t’es arrêté à' : 'Tu commences à'),
          h('h2', { class: 'stop-name' }, name(at || next)),
          h('p', { class: 'muted' }, `Page ${pageOf(starts, at || next)}`),
          h('a', { class: 'btn primary', href: link(next) }, icon('play'), at ? `Continuer au verset ${next[1]}` : 'Lire'),
          ahead > 0 && ahead <= 300 && h('button', { type: 'button', class: 'btn', onclick: () => { stopAt(seen, starts, all); draw(); toast('Arrêt noté.'); } }, icon('flag'), `Noter l’arrêt à ${name(seen)}`),
          h('p', { class: 'muted note' }, 'Pendant la lecture, touche le drapeau sous un verset pour noter où tu t’arrêtes. Un repère y reste affiché.')),
      !finished && h('div', { class: 'card stack' },
        h('h2', {}, 'Aujourd’hui'),
        left <= 0 ? h('p', {}, 'Objectif du jour atteint.') : [
          h('p', {}, `Lire jusqu’à ${name(goal)}`),
          h('p', { class: 'muted' }, `Encore ${verses(left)}, pages ${pageOf(starts, next)} à ${plan.to}`),
          h('button', { type: 'button', class: 'btn', onclick: () => undoable('Objectif du jour atteint.', ['khatm'], () => { stopAt(goal, starts, all); draw(); }, draw) }, 'J’ai tout lu')]),
      h('div', { class: 'card stack' },
        h('p', { class: 'big num' }, `${(Math.floor((plan.done / PAGES) * 1000) / 10).toLocaleString(LOCALE)} %`),
        h('progress', { max: PAGES, value: plan.done, 'aria-label': 'Progression de la lecture' }),
        h('p', { class: 'muted' }, `${plan.done} pages lues sur ${PAGES}`),
        !finished && h('p', { class: 'muted' }, `${plan.left} jour${plan.left > 1 ? 's restants' : ' restant'}`)),
      h('button', { type: 'button', class: 'btn quiet danger', onclick: () => undoable('Objectif arrêté.', ['khatm'], () => { stopKhatm(); draw(); }, draw) }, 'Arrêter cet objectif')));
  };
  draw();
}

/** Drapeau sous un verset : note que la lecture s'est arrêtée là. */
export function readButton(surah, ayah) {
  return h('button', {
    type: 'button', class: 'icon-btn stop-btn', 'aria-label': 'Je m’arrête ici', 'aria-pressed': 'false',
    onclick: async (e) => {
      const list = e.currentTarget.closest('.verses');
      try {
        const [starts, all] = await Promise.all([pages(), surahs()]);
        stopAt([surah.id, ayah], starts, all);
        await showStop(list, surah.id);
        toast(`Arrêt noté : ${surah.name}, verset ${ayah}`);
      } catch { toast('Chargement impossible. Vérifie la connexion.'); }
    },
  }, icon('flag'));
}

/** Repères dans le texte : « Tu t'es arrêté ici » et la fin de l'objectif du jour. */
export async function showStop(list, surah) {
  if (!settings.khatm) return;
  const [starts, all] = await Promise.all([pages(), surahs()]);
  const plan = khatmToday();
  const at = stoppedAt(starts, all);
  const goal = endOfPage(plan.to, starts, all);
  list.querySelectorAll('.stop-line').forEach((el) => el.remove());
  for (const b of list.querySelectorAll('.stop-btn')) { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); }
  const line = ([s, a], cls, name, text) => {
    const verse = s === surah && list.querySelector(`#v${a}`);
    if (verse) verse.append(h('p', { class: `stop-line ${cls}` }, icon(name), h('span', {}, text)));
    return verse;
  };
  const here = at && line(at, 'here', 'flag', 'Tu t’es arrêté ici');
  if (here) { const b = here.querySelector('.stop-btn'); b?.classList.add('on'); b?.setAttribute('aria-pressed', 'true'); }
  if (versesBetween(at, goal, all) > 0) line(goal, 'goal', 'check', 'Fin de l’objectif du jour');
}

/* ---------- Réviser des versets ---------- */

async function hifzPage(root, alive) {
  const all = await surahs();
  if (!alive()) return;

  const home = () => {
    const due = dueToday();
    const summary = hifzSummary();
    const surah = h('select', { class: 'field', 'aria-label': 'Sourate' }, all.map((s) => h('option', { value: s.id }, `${s.id}. ${s.name}`)));
    surah.value = settings.lastRead?.surah || 114;
    const from = h('input', { type: 'number', class: 'field short', min: 1, value: 1, 'aria-label': 'Du verset' });
    const to = h('input', { type: 'number', class: 'field short', min: 1, value: 5, 'aria-label': 'Au verset' });
    const range = () => {
      const s = all[Number(surah.value) - 1];
      const a = Math.min(s.verses, Math.max(1, Number(from.value) || 1));
      return [s, a, Math.min(s.verses, Math.max(a, Number(to.value) || a))];
    };
    root.replaceChildren(pageHead('Réviser des versets', '#/coran/reviser'), h('div', { class: 'narrow stack' },
      h('div', { class: 'card stack' },
        h('h2', {}, due.length ? `${verses(due.length)} à réviser aujourd’hui` : 'Rien à réviser aujourd’hui'),
        due.length > 0 && h('button', { type: 'button', class: 'btn primary', onclick: () => session(due) }, 'Réviser')),
      h('div', { class: 'card stack' },
        h('h2', {}, 'Ajouter des versets'), surah,
        h('div', { class: 'row' }, h('label', { class: 'row' }, 'Du', from), h('label', { class: 'row' }, 'au', to)),
        h('div', { class: 'row wrap' },
          h('button', { type: 'button', class: 'btn', onclick: () => { const [s, a, b] = range(); addToHifz(s.id, a, b); toast('Versets ajoutés à tes révisions.'); home(); } }, 'Ajouter'),
          h('button', { type: 'button', class: 'btn quiet', onclick: () => { const [s, a, b] = range(); recite(s, a, b, true); } }, 'Écouter en boucle')),
        h('p', { class: 'muted note' }, 'Un verset su revient après 1, 3, 7, 14, 30 puis 90 jours. Un verset oublié revient le lendemain.')),
      summary.length > 0 && h('div', { class: 'card' }, h('h2', {}, 'Mes versets'),
        h('ul', { class: 'plain-list' }, summary.map((row) => h('li', {},
          h('a', { href: `#/coran/${row.surah}` }, all[row.surah - 1].name),
          h('span', { class: 'muted num' }, `${verses(row.total)}, dont ${row.solid} acquis`),
          h('button', { type: 'button', class: 'icon-btn', 'aria-label': `Supprimer ${all[row.surah - 1].name}`, onclick: () => undoable('Sourate retirée de tes révisions.', ['hifz'], () => { removeFromHifz(row.surah); home(); }, home) }, icon('close'))))))));
  };

  // Pendant une série, le retour ramène à la liste des versets, pas hors de la page.
  const sessionHead = () => h('header', { class: 'page-head sub' }, h('button', { type: 'button', class: 'icon-btn round back', 'aria-label': 'Retour', onclick: home }, icon('back')), h('h1', {}, 'Réviser des versets'));

  const session = async (queue) => {
    if (!queue.length) { toast('Révision terminée.'); home(); return; }
    const [key, ...rest] = queue;
    const [s, a] = key.split(':').map(Number);
    root.replaceChildren(sessionHead(), loading());
    const list = await getSurah(s).catch(() => null);
    if (!alive()) return;
    if (!list) { root.replaceChildren(failure('Impossible de charger le texte.', () => session(queue))); return; }
    const words = plain(list[a - 1]).split(' ');
    const text = h('p', { class: 'quran', lang: 'ar', dir: 'rtl' }, `${words.slice(0, Math.min(2, Math.floor(words.length / 3))).join(' ')} …`);
    const answer = (known) => { review(key, known); session(rest); };
    const actions = h('div', { class: 'row wrap' });
    actions.append(
      h('button', { type: 'button', class: 'btn primary', onclick: () => {
        text.textContent = plain(list[a - 1]);
        actions.replaceChildren(
          h('button', { type: 'button', class: 'btn primary', onclick: () => answer(true) }, 'Je le savais'),
          h('button', { type: 'button', class: 'btn', onclick: () => answer(false) }, 'À revoir'));
      } }, 'Montrer le verset'),
      h('button', { type: 'button', class: 'btn quiet', onclick: () => recite(all[s - 1], a, a) }, 'Écouter'));
    root.replaceChildren(sessionHead(), h('div', { class: 'narrow stack' },
      h('p', { class: 'muted' }, `Reste : ${queue.length}`),
      h('div', { class: 'card stack' },
        h('h2', {}, `${all[s - 1].name}, verset ${a}`),
        a > 1 && h('p', { class: 'dhikr-ar muted', lang: 'ar', dir: 'rtl' }, `… ${plain(list[a - 2]).split(' ').slice(-4).join(' ')}`),
        text, actions)));
  };
  home();
}

/* ---------- Accès depuis la liste des sourates ---------- */

const row = (href, symbol, title, detail) => ({ href, icon: symbol, title, detail });

const dueText = () => {
  const toRevise = dueSurahs().length;
  const due = dueToday().length;
  return {
    surahs: toRevise > 0 && `${toRevise} sourate${toRevise > 1 ? 's' : ''} à réviser aujourd’hui`,
    verses: due > 0 && `${verses(due)} à réviser aujourd’hui`,
  };
};

/** Mes lectures : l'objectif, les révisions et les raccourcis. */
export function quranTools(all) {
  const plan = khatmToday();
  const at = settings.khatm?.at;
  const due = dueText();
  const small = (href, name, title) => h('a', { class: 'tile small', href }, icon(name), h('span', {}, title));
  return h('div', { class: 'stack' },
    menu([
      row('#/coran/objectif', 'flag', 'Objectif de lecture', !plan ? 'Finir le Coran à ton rythme' : plan.done >= plan.to ? 'Objectif du jour atteint.' : at ? `Arrêt : ${all[at[0] - 1].name}, verset ${at[1]}` : `Aujourd’hui : pages ${plan.from} à ${plan.to}`),
      row('#/coran/reviser', 'repeat', 'Réviser ce que je connais', due.surahs || due.verses || 'Sourates, versets et jeu « Devine la suite »')]),
    h('div', { class: 'tiles three' },
      small('#/coran/favoris', 'star', 'Favoris'), small('#/coran/kahf', 'sun', 'Al-Kahf'), small('#/tafsir', 'tafsir', 'Tafsirs')));
}

/** Sommaire des révisions : par sourate, par verset, ou en jeu. */
function reviseHub(root) {
  const due = dueText();
  const nothing = 'Rien à réviser aujourd’hui';
  root.replaceChildren(pageHead('Réviser', '#/coran'), h('div', { class: 'narrow stack' }, menu([
    row('#/coran/revision', 'calendar', 'Réviser mes sourates', due.surahs || (Object.keys(settings.known).length ? nothing : 'Des sourates entières, à ton rythme')),
    row('#/coran/memo', 'repeat', 'Réviser des versets', due.verses || (Object.keys(settings.hifz).length ? nothing : 'Quelques versets, de plus en plus espacés')),
    row('#/coran/suite', 'quiz', 'Devine la suite', 'Un verset au hasard : trouve la suite et la sourate')])));
}

const PAGE_RENDERERS = { kahf: kahfPage, revision: revisionPage, reviser: reviseHub, favoris: favoritesPage, objectif: khatmPage, memo: hifzPage, suite: quizPage, 'hors-ligne': offlinePage };
export const isProgressPage = (id) => id in PAGE_RENDERERS;

export function renderProgress(root, id, option) {
  let live = true;
  const start = async () => {
    root.replaceChildren(loading());
    try { await PAGE_RENDERERS[id](root, () => live, option); } catch { if (live) root.replaceChildren(failure('Chargement impossible. Vérifie la connexion.', start)); }
  };
  start();
  return () => { live = false; };
}
