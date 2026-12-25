// Page Réglages, ouverte depuis l'en-tête de chaque rubrique.

import { h, icon, segmented, subHead, part, applyTheme, openPanel, closePanel, menu, toast } from './ui.js';
import { settings, save } from './store.js';
import { LANG, LANGUAGES, OWN_NAME } from './i18n.js';
import { METHODS } from './prayer-times.js';
import { DEFAULT_TAFSIR } from './tafsir.js';
import { placePicker, openMethod } from './prayer-view.js';
import { NATIVE } from './native.js';
import { ANDROID } from './android.js';
import { widgetsLinked } from './widget.js';

/** Langue de toute l'app : la page se recharge pour que chaque texte change. */
export function languageList() {
  return h('div', { class: 'choices', role: 'radiogroup', 'aria-label': 'Langue' }, LANGUAGES.map(([id, name]) => h('label', { lang: id },
    h('input', {
      type: 'radio', name: 'lang', value: id, checked: id === LANG,
      onchange: () => { save({ lang: id, tafsir: DEFAULT_TAFSIR[id], tajwidLang: id === 'ar' ? 'ar' : 'fr' }); location.reload(); },
    }),
    h('span', {}, name.replace(/ \(..\)$/, '')))));
}

/** Explications dans ma langue, avec l'arabe à côté, ou en arabe seul. Le même choix vaut partout. */
export const explainPicker = (refresh = () => {}) => (LANG === 'ar' ? '' : segmented('Langue des explications',
  [['fr', OWN_NAME], ['both', `${OWN_NAME} + عربي`], ['ar', 'عربي']], settings.tajwidLang, (v) => { save({ tajwidLang: v }); refresh(); }));

const toggle = (label, hint, checked, onchange) => h('label', { class: 'setting switch' },
  h('span', {}, label, hint && h('small', { class: 'muted' }, hint)),
  h('input', { type: 'checkbox', role: 'switch', checked, onchange: (e) => onchange(e.target.checked) }));

export function renderSettings(root) {
  const reader = (key) => (on) => save({ reader: { ...settings.reader, [key]: on } });

  const placeRow = h('div', { class: 'links' });
  const drawPlace = () => placeRow.replaceChildren(
    h('button', { type: 'button', class: 'link-row', onclick: () => openPanel('Changer de lieu', placePicker(() => { closePanel(); drawPlace(); })) },
      h('span', {}, h('span', { class: 'muted' }, 'Lieu'), h('strong', {}, settings.place?.name || 'À choisir')), icon('next')),
    h('button', { type: 'button', class: 'link-row', onclick: () => openMethod(drawPlace) },
      h('span', {}, h('span', { class: 'muted' }, 'Méthode de calcul'), h('strong', {}, METHODS[settings.method].name)), icon('next')));
  drawPlace();

  root.replaceChildren(subHead('Réglages', '#/prieres'), h('div', { class: 'narrow parts' },
    part('Langue', 'Elle change tous les textes de l’app.', languageList()),
    part('Apparence', null, segmented('Apparence', [['light', 'Beige'], ['dark', 'Marron'], ['auto', 'Auto']], settings.theme, (theme) => { save({ theme }); applyTheme(theme); })),
    LANG !== 'ar' && part('Lecture', 'Ce que tu veux voir à côté du texte arabe.', h('div', { class: 'card stack' },
      h('div', { class: 'stack tight' }, h('span', {}, 'Explications du tajwid'), explainPicker()),
      toggle('Traduction du Coran', null, settings.reader.translation, reader('translation')),
      toggle('Phonétique du Coran', 'Prononciation approximative, en lettres latines', settings.reader.phonetic, reader('phonetic')),
      toggle('Phonétique des adhkar', null, settings.adhkarPhonetic, (adhkarPhonetic) => save({ adhkarPhonetic })))),
    part('Horaires', null, placeRow),
    ANDROID && part('Widgets et montre', null, h('div', { class: 'card stack' },
      h('p', {}, 'Touche un widget pour l’ajouter à l’écran d’accueil.'),
      h('div', { class: 'row wrap' }, [['next', 'Prochaine prière'], ['done', 'Prières faites'], ['ramadan', 'Ramadan'], ['dhikr', 'Dhikr'], ['tajwid', 'Tajwid']].map(([id, name]) =>
        h('button', { type: 'button', class: 'chip', onclick: () => { if (!ANDROID.pinWidget(id)) toast('Appuie longtemps sur l’écran d’accueil, touche « Widgets », puis cherche Sakina.'); } }, name))),
      h('p', { class: 'muted' }, 'Sur une Galaxy Watch, l’app Sakina reçoit ta ville, tes réglages et ton suivi depuis ce téléphone.'),
      h('button', { type: 'button', class: 'btn', onclick: () => ANDROID.openAlarmSettings() }, icon('bell'), 'Vérifier les autorisations de l’adhan'))),
    NATIVE && !ANDROID && widgetsLinked() !== null && part('Widgets', null, h('div', { class: 'card stack' },
      h('p', {}, 'Appuie longtemps sur l’écran d’accueil, touche « Modifier », puis « Ajouter un widget », et cherche Sakina.'),
      h('p', { class: 'muted' }, widgetsLinked()
        ? 'Tes widgets suivent les réglages et le suivi de l’app.'
        : 'Si un widget reste vide, ou si ses heures diffèrent de l’app : appuie longtemps dessus, touche « Modifier le widget », puis choisis ta ville et ta méthode de calcul.'))),
    part('Hors connexion', null, menu([{ href: '#/tafsir', icon: 'tafsir', title: 'Coran et tafsirs à télécharger' }])),
    h('p', { class: 'muted note' }, 'Tes réglages et ton suivi restent sur cet appareil.')));
  return null;
}
