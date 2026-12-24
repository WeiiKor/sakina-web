// Pages rattachées au Coran : favoris, objectif de lecture, mémorisation.

import { h, ar, icon, openPanel, closePanel, toast, segmented, loading, failure, fetchJSON } from './ui.js';
import { settings, save } from './store.js';
import { LANG } from './i18n.js';
import { surahs, getSurah } from './quran.js';
import { recite } from './recitation.js';
import { revisionPage } from './revision-view.js';
import { dueSurahs } from './revision.js';
import { kahfPage } from './kahf.js';
import {
  PAGES, favorite, setFavorite, pages, pageOf, startKhatm, stopKhatm, khatmToday, readUpTo,
  addToHifz, removeFromHifz, dueToday, review, hifzSummary,
} from './progress.js';

const pageHead = (title, back) => h('header', { class: 'page-head sub' },
  h('a', { class: 'icon-btn', href: back, 'aria-label': 'Retour' }, icon('back')), h('h1', {}, title));

/* ---------- Favoris ---------- */

function openNote(id, refresh) {
  const area = h('textarea', { class: 'field', rows: 5, 'aria-label': 'Note personnelle', placeholder: 'Note personnelle' });
  area.value = favorite(id)?.note || '';
  openPanel('Favori', area,
    h('div', { class: 'row wrap' },
      h('button', { type: 'button', class: 'btn primary', onclick: () => { setFavorite(id, { ...favorite(id), note: area.value.trim() }); closePanel(); refresh(); } }, 'Enregistrer'),
      h('button', { type: 'button', class: 'btn quiet danger', onclick: () => { setFavorite(id, null); closePanel(); refresh(); } }, 'Retirer des favoris')));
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

async function favoritesPage(root, alive) {
  const [all, book] = await Promise.all([surahs(), fetchJSON('data/adhkar.json')]);
  const ids = Object.keys(settings.favorites).sort((a, b) => settings.favorites[b].at - settings.favorites[a].at);
  const items = await Promise.all(ids.map(async (id) => {
    const [kind, ref] = id.split('/');
    const [a, b] = ref.split(':').map(Number);
    if (kind === 'v') {
      const verse = (await getSurah(a))[b - 1];
      return { id, href: `#/coran/${a}/${b}`, title: `${all[a - 1].name}, verset ${b}`, arabic: verse.text.replace(/<span.*?<\/span>/g, '').replace(/<[^>]+>/g, ''), meaning: verse.meaning };
    }
    const item = book[a - 1].items[b - 1];
    return { id, href: `#/adhkar/${a}`, title: book[a - 1][LANG], arabic: item.ar, meaning: LANG === 'ar' ? '' : item[LANG] };
  }));
  if (!alive()) return;
  const draw = () => root.replaceChildren(pageHead('Favoris', '#/coran'),
    items.some((x) => favorite(x.id))
      ? h('ul', { class: 'cards' }, items.filter((x) => favorite(x.id)).map((x) => h('li', { class: 'card' },
        h('a', { class: 'card-title', href: x.href }, x.title),
        h('p', { class: 'dhikr-ar clamp', lang: 'ar', dir: 'rtl' }, x.arabic),
        x.meaning && h('p', { class: 'clamp' }, x.meaning),
        favorite(x.id).note && h('blockquote', {}, favorite(x.id).note),
        h('button', { type: 'button', class: 'btn quiet', onclick: () => openNote(x.id, draw) }, favorite(x.id).note ? 'Modifier la note' : 'Ajouter une note'))))
      : h('p', { class: 'state' }, 'Aucun favori. Touche l’étoile sous un verset ou une invocation pour le garder ici.'));
  draw();
}

/* ---------- Objectif de lecture ---------- */

async function khatmPage(root, alive) {
  const [starts, all] = await Promise.all([pages(), surahs()]);
  if (!alive()) return;
  const where = (page) => { const [s, a] = starts[page - 1]; return { text: `${all[s - 1].name}, verset ${a}`, href: `#/coran/${s}/${a}` }; };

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
    const todayDone = plan.done >= plan.to;
    const next = Math.min(PAGES, plan.done + 1);
    root.replaceChildren(pageHead('Objectif de lecture', '#/coran'), h('div', { class: 'narrow stack' },
      h('div', { class: 'card stack' },
        h('p', { class: 'big num' }, `${Math.floor((plan.done / PAGES) * 100)} %`),
        h('progress', { max: PAGES, value: plan.done, 'aria-label': 'Progression de la lecture' }),
        h('p', { class: 'muted' }, `${plan.done} pages lues sur ${PAGES}`),
        !finished && h('p', { class: 'muted' }, `${plan.left} jours restants`)),
      finished ? h('p', { class: 'state' }, 'Lecture complète terminée. Qu’Allah l’accepte.')
        : h('div', { class: 'card stack' },
          h('h2', {}, `Aujourd’hui : pages ${plan.from} à ${plan.to}`),
          todayDone ? h('p', {}, 'Objectif du jour atteint.') : h('p', { class: 'muted' }, where(next).text),
          h('div', { class: 'row wrap' },
            h('a', { class: 'btn primary', href: where(next).href }, 'Lire'),
            !todayDone && h('button', { type: 'button', class: 'btn', onclick: () => { readUpTo(plan.to); draw(); } }, 'J’ai tout lu')),
          h('p', { class: 'muted note' }, 'Pendant la lecture, touche la coche sous un verset pour noter où tu t’es arrêté.')),
      h('button', { type: 'button', class: 'btn quiet danger', onclick: () => { stopKhatm(); draw(); } }, 'Arrêter cet objectif')));
  };
  draw();
}

/** Coche sous un verset : enregistre la progression, à la page entière. */
export function readButton(surah, ayah) {
  return h('button', {
    type: 'button', class: 'icon-btn', 'aria-label': 'Lu jusqu’ici',
    onclick: async () => {
      const starts = await pages();
      const page = pageOf(starts, [surah.id, ayah]);
      const following = ayah < surah.verses ? [surah.id, ayah + 1] : [surah.id + 1, 1];
      const complete = page === PAGES ? surah.id === 114 && ayah === surah.verses : pageOf(starts, following) > page;
      readUpTo(complete ? page : page - 1);
      toast(`Progression notée : page ${page}.`);
    },
  }, icon('check'));
}

/* ---------- Mémorisation ---------- */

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
    root.replaceChildren(pageHead('Mémorisation', '#/coran'), h('div', { class: 'narrow stack' },
      h('div', { class: 'card stack' },
        h('h2', {}, due.length ? `${due.length} versets à réviser aujourd’hui` : 'Rien à réviser aujourd’hui'),
        due.length > 0 && h('button', { type: 'button', class: 'btn primary', onclick: () => session(due) }, 'Réviser')),
      h('div', { class: 'card stack' },
        h('h2', {}, 'Ajouter des versets'), surah,
        h('div', { class: 'row' }, h('label', { class: 'row' }, 'Du', from), h('label', { class: 'row' }, 'au', to)),
        h('div', { class: 'row wrap' },
          h('button', { type: 'button', class: 'btn', onclick: () => { const [s, a, b] = range(); addToHifz(s.id, a, b); toast('Versets ajoutés à tes révisions.'); home(); } }, 'Ajouter'),
          h('button', { type: 'button', class: 'btn quiet', onclick: () => { const [s, a, b] = range(); recite(s, a, b, true); } }, 'Écouter en boucle')),
        h('p', { class: 'muted note' }, 'Un verset su revient après 1, 3, 7, 14, 30 puis 90 jours. Un verset oublié revient le lendemain.')),
      summary.length > 0 && h('div', { class: 'card' }, h('h2', {}, 'Mes sourates'),
        h('ul', { class: 'plain-list' }, summary.map((row) => h('li', {},
          h('a', { href: `#/coran/${row.surah}` }, all[row.surah - 1].name),
          h('span', { class: 'muted num' }, `${row.total} versets, dont ${row.solid} acquis`),
          h('button', { type: 'button', class: 'icon-btn', 'aria-label': `Supprimer ${all[row.surah - 1].name}`, onclick: () => { removeFromHifz(row.surah); home(); } }, icon('close'))))))));
  };

  const session = async (queue) => {
    if (!queue.length) { toast('Révision terminée.'); home(); return; }
    const [key, ...rest] = queue;
    const [s, a] = key.split(':').map(Number);
    root.replaceChildren(pageHead('Mémorisation', '#/coran/memo'), loading());
    const verses = await getSurah(s).catch(() => null);
    if (!alive()) return;
    if (!verses) { root.replaceChildren(failure('Impossible de charger le texte.', () => session(queue))); return; }
    const plain = (v) => v.text.replace(/<span.*?<\/span>/g, '').replace(/<[^>]+>/g, '').trim();
    const words = plain(verses[a - 1]).split(' ');
    const text = h('p', { class: 'quran', lang: 'ar', dir: 'rtl' }, `${words.slice(0, Math.min(2, Math.floor(words.length / 3))).join(' ')} …`);
    const answer = (known) => { review(key, known); session(rest); };
    const actions = h('div', { class: 'row wrap' });
    actions.append(
      h('button', { type: 'button', class: 'btn primary', onclick: () => {
        text.textContent = plain(verses[a - 1]);
        actions.replaceChildren(
          h('button', { type: 'button', class: 'btn primary', onclick: () => answer(true) }, 'Je le savais'),
          h('button', { type: 'button', class: 'btn', onclick: () => answer(false) }, 'À revoir'));
      } }, 'Montrer le verset'),
      h('button', { type: 'button', class: 'btn quiet', onclick: () => recite(all[s - 1], a, a) }, 'Écouter'));
    root.replaceChildren(pageHead('Mémorisation', '#/coran'), h('div', { class: 'narrow stack' },
      h('p', { class: 'muted' }, `Reste : ${queue.length}`),
      h('div', { class: 'card stack' },
        h('h2', {}, `${all[s - 1].name}, verset ${a}`),
        a > 1 && h('p', { class: 'dhikr-ar muted', lang: 'ar', dir: 'rtl' }, `… ${plain(verses[a - 2]).split(' ').slice(-4).join(' ')}`),
        text, actions)));
  };
  home();
}

/* ---------- Accès depuis la liste des sourates ---------- */

export function quranTools() {
  const plan = khatmToday();
  const due = dueToday().length;
  const toRevise = dueSurahs().length;
  const tile = (href, name, title, detail) => h('a', { class: 'tile', href }, icon(name), h('span', {}, h('strong', {}, title), detail && h('small', { class: 'muted' }, detail)));
  return h('div', { class: 'tiles' },
    tile('#/coran/objectif', 'check', 'Objectif de lecture', plan && (plan.done >= plan.to ? 'Objectif du jour atteint.' : `Aujourd’hui : pages ${plan.from} à ${plan.to}`)),
    tile('#/coran/revision', 'calendar', 'Réviser mes sourates', toRevise > 0 && `${toRevise} sourate${toRevise > 1 ? 's' : ''} à réviser aujourd’hui`),
    tile('#/coran/memo', 'repeat', 'Mémorisation', due > 0 && `${due} versets à réviser aujourd’hui`),
    tile('#/coran/kahf', 'sun', 'Al-Kahf du vendredi'),
    tile('#/coran/favoris', 'star', 'Favoris'),
    tile('#/tafsir', 'tafsir', 'Tafsirs à télécharger'));
}

const PAGE_RENDERERS = { kahf: kahfPage, revision: revisionPage, favoris: favoritesPage, objectif: khatmPage, memo: hifzPage };
export const isProgressPage = (id) => id in PAGE_RENDERERS;

export function renderProgress(root, id) {
  let live = true;
  const start = async () => {
    root.replaceChildren(loading());
    try { await PAGE_RENDERERS[id](root, () => live); } catch { if (live) root.replaceChildren(failure('Chargement impossible. Vérifie la connexion.', start)); }
  };
  start();
  return () => { live = false; };
}
