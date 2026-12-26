// Hadith du jour : le rond de l'écran Horaires, qui brille tant qu'il n'est pas lu, et sa page.

import { h, icon, part, subHead, openPanel, closePanel, toast, undoable } from './ui.js';
import { LANG, LOCALE, t } from './i18n.js';
import { settings } from './store.js';
import { HADITHS, hadithOf } from './hadiths.js';
import { HADITH_LINK, hadithDay, isHadithRead, markHadithRead, setHadith, hadithId } from './hadith-day.js';
import { hadithProof, L } from './salat-view.js';
import { COLLECTIONS } from './salat.js';
import { hijriText } from './calendar.js';
import { favorite, setFavorite } from './progress.js';
import { askPermission } from './alerts.js';
import { calendarFile, shareCalendar } from './revision.js';
import { NATIVE } from './native.js';

const SHOWN = 3; // au-delà, la liste se déplie
const refOf = ([book, number]) => `${L(COLLECTIONS[book])} ${number}`;
const proof = ([book, number, texts]) => hadithProof({ h: texts, s: [book, number], g: 'sahih' });

/** Rond en haut des Horaires. */
export const hadithButton = () => h('a', {
  class: isHadithRead() ? 'icon-btn round' : 'icon-btn round unread', href: HADITH_LINK,
  'aria-label': isHadithRead() ? 'Hadith du jour' : 'Hadith du jour, pas encore lu',
}, icon('book'));

/* ---------- Favoris ---------- */

const kept = () => HADITHS.filter((x) => favorite(hadithId(x))).sort((a, b) => favorite(hadithId(b)).at - favorite(hadithId(a)).at);
const remove = (hadith, refresh) => undoable('Retiré des favoris.', ['favorites'], () => { setFavorite(hadithId(hadith), null); refresh(); }, refresh);

/** Un favori, en entier, avec une note à soi. */
function openKept(hadith, refresh) {
  const id = hadithId(hadith);
  const note = h('textarea', { class: 'field', rows: 4, 'aria-label': 'Note personnelle', placeholder: 'Note personnelle', value: favorite(id).note || '' });
  note.addEventListener('input', () => { if (favorite(id)) setFavorite(id, { ...favorite(id), note: note.value }); });
  openPanel('Hadith favori', h('div', { class: 'hadith-full' }, proof(hadith)), note,
    h('div', { class: 'panel-foot actions' },
      h('button', { type: 'button', class: 'btn primary', onclick: () => { closePanel(); refresh(); } }, 'Enregistrer'),
      h('button', { type: 'button', class: 'btn', onclick: () => { closePanel(); remove(hadith, refresh); } }, 'Retirer')));
}

function keptList(refresh) {
  const box = h('div', { class: 'bookmarks' });
  let open = false;
  const row = (hadith) => h('div', { class: 'resume marked' },
    h('button', { type: 'button', class: 'kept', onclick: () => openKept(hadith, refresh) }, h('span', { class: 'resume-icon' }, icon('starOn')),
      h('span', { class: 'menu-text' }, h('strong', { class: 'two-lines' }, L(hadith[2])), h('span', { class: 'muted' }, refOf(hadith))), icon('next')),
    h('button', { type: 'button', class: 'icon-btn', 'aria-label': `Retirer des favoris : ${refOf(hadith)}`, onclick: () => remove(hadith, refresh) }, icon('close')));
  const draw = () => {
    const list = kept();
    box.replaceChildren(...(list.length ? [part(`Mes hadiths favoris (${list.length})`, null,
      h('div', {}, (open ? list : list.slice(0, SHOWN)).map(row)),
      list.length > SHOWN && h('button', { type: 'button', class: 'btn quiet', onclick: () => { open = !open; draw(); } }, open ? 'Réduire' : `Voir les ${list.length} favoris`))] : []));
  };
  draw();
  return { box, draw };
}

/* ---------- Rappel ---------- */

function reminder() {
  const calendar = !NATIVE && h('button', {
    type: 'button', class: 'btn',
    onclick: () => shareCalendar(calendarFile([{ id: 'hadith', daily: settings.hadith.at }], t('Hadith du jour'), t('Touche le lien pour lire le hadith du jour.'), `${location.origin}${location.pathname}${HADITH_LINK}`)),
  }, icon('calendar'), 'Ajouter à mon calendrier');
  // Le champ garde sa place quand on choisit l'heure : le redessiner refermerait la roulette de l'iPhone.
  const time = h('input', { type: 'time', class: 'field short', value: settings.hadith.at, onchange: () => { if (time.value) setHadith({ at: time.value }); else time.value = settings.hadith.at; } });
  const more = h('div', { class: 'stack', hidden: !settings.hadith.on },
    h('label', { class: 'setting' }, h('span', {}, 'Heure du rappel'), time), calendar,
    h('p', { class: 'muted note' }, NATIVE ? 'Tu reçois le hadith même app fermée. Si tu l’as déjà lu ce jour-là, tu n’es pas dérangé.'
      : 'L’app te prévient à cette heure si elle est ouverte. Pour un rappel même app fermée, ajoute-le à ton calendrier.'));
  return h('div', { class: 'card stack' },
    h('label', { class: 'setting switch' }, h('span', {}, 'Me prévenir chaque jour'),
      h('input', {
        type: 'checkbox', role: 'switch', checked: settings.hadith.on,
        onchange: async (e) => {
          const on = e.target.checked;
          setHadith({ on });
          more.hidden = !on;
          if (on && await askPermission() === 'denied') toast('Les notifications sont bloquées pour Sakina. Autorise-les dans les réglages du téléphone.');
        },
      })), more);
}

/* ---------- Page ---------- */

export function hadithPage(root) {
  let back = 0;
  const main = h('div', { class: 'stack' });
  const favorites = keptList(() => refresh());

  const draw = (step = 0) => {
    const time = hadithDay() - back * 864e5;
    const hadith = hadithOf(time);
    const id = hadithId(hadith);
    const day = new Intl.DateTimeFormat(LOCALE, { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' }).format(time);
    if (!back) markHadithRead();
    const on = Boolean(favorite(id));
    main.replaceChildren(
      h('div', { class: 'day-nav' },
        h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Jour précédent', disabled: back >= HADITHS.length - 1, onclick: () => { back++; draw(-1); } }, icon('back')),
        h('button', { type: 'button', class: 'day', title: 'Revenir à aujourd’hui', onclick: () => { if (back) { back = 0; draw(1); } } },
          h('strong', {}, back ? day : t('Aujourd’hui')), h('span', { class: 'muted' }, back ? hijriText(time) : day)),
        h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Jour suivant', disabled: !back, onclick: () => { back--; draw(1); } }, icon('next'))),
      h('div', { class: `card stack hadith-full${on ? ' kept-card' : ''}${step ? ` from-${step > 0 ? 'end' : 'start'}` : ''}` }, proof(hadith),
        h('button', {
          type: 'button', class: on ? 'btn star-btn on' : 'btn star-btn', 'aria-pressed': String(on),
          onclick: () => {
            if (on) { remove(hadith, refresh); return; }
            setFavorite(id, { note: '', at: Date.now() });
            refresh();
            toast('Ajouté à tes hadiths favoris, juste en dessous.');
          },
        }, icon(on ? 'starOn' : 'star'), on ? 'Dans mes favoris' : 'Ajouter aux favoris')));
  };
  const refresh = () => { draw(); favorites.draw(); };

  draw();
  root.replaceChildren(subHead('Hadith du jour', '#/prieres'), h('div', { class: 'narrow parts' },
    main, favorites.box, part('Rappel', null, reminder()),
    h('p', { class: 'muted note' }, 'Hadiths d’Al-Boukhari et de Mouslim, parfois un extrait. Le texte arabe vient d’une base de hadiths. La traduction en rend le sens et n’a pas été relue par un enseignant.')));
}
