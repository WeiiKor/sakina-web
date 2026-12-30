// Page Réglages, ouverte depuis l'en-tête de chaque rubrique.

import { h, icon, segmented, subHead, part, applyTheme, openPanel, closePanel, menu, toast } from './ui.js';
import { settings, save, exportData, readCopy, restoreCopy } from './store.js';
import { shareFile, shareCalendar, calendarFile } from './revision.js';
import { comingPrayers } from './schedule.js';
import { dayKey } from './progress.js';
import { PALETTES, paletteColors, ownColor, isOwnColor, RAINBOW, vivid } from './palette.js';
import { LANG, LANGUAGES, OWN_NAME, LOCALE, t } from './i18n.js';
import { METHODS } from './prayer-times.js';
import { DEFAULT_TAFSIR } from './tafsir.js';
import { placePicker, openMethod } from './prayer-view.js';
import { NATIVE } from './native.js';
import { ANDROID, onAndroid } from './android.js';
import { widgetsLinked } from './widget.js';

/** Langue de toute l'app : la page se recharge pour que chaque texte change. */
export function languageList() {
  return h('div', { class: 'choices', role: 'radiogroup', 'aria-label': 'Langue' }, LANGUAGES.map(([id, name]) => h('label', { lang: id },
    h('input', {
      type: 'radio', name: 'lang', value: id, checked: id === LANG,
      onchange: () => { save({ lang: id, tafsir: DEFAULT_TAFSIR[id], tajwidLang: id === 'ar' ? 'ar' : 'fr' }); location.reload(); },
    }),
    h('span', {}, document.createTextNode(name.replace(/ \(..\)$/, '')))))); // chaque langue dans sa langue, sans traduction
}

/** Explications dans ma langue, avec l'arabe à côté, ou en arabe seul. Le même choix vaut partout. */
export const explainPicker = (refresh = () => {}) => (LANG === 'ar' ? '' : segmented('Langue des explications',
  [['fr', OWN_NAME], ['both', `${OWN_NAME} + عربي`], ['ar', 'عربي']], settings.tajwidLang, (v) => { save({ tajwidLang: v }); refresh(); }));

onAndroid('saved', ({ ok }) => toast(ok ? 'Copie enregistrée.' : 'La copie n’a pas pu être enregistrée.'));

/** Copie de tous les suivis dans un fichier, et reprise d'une copie : changement de téléphone, réinstallation. */
const CALENDAR_DAYS = 90;
/** Prières dans l'app Calendrier : une Apple Watch prévient alors de son côté, pendant que l'iPhone joue l'adhan. */
function calendarSection() {
  const add = () => {
    if (!settings.place) { toast('Choisis d’abord ta ville.'); return; }
    const events = comingPrayers(CALENDAR_DAYS).map((p) => ({ id: `priere-${p.id}-${p.day}`, at: p.at, title: t(p.fr), minutes: 5 }));
    shareCalendar(calendarFile(events, t('Prière'), settings.place.name));
  };
  return part('Prières dans le calendrier', 'Pour être prévenu aussi sur la montre', h('div', { class: 'card stack' },
    h('p', {}, 'Ajoute les cinq prières des 90 prochains jours, avec une alerte à l’heure. Sur iPhone, ouvre cette page dans Safari.'),
    h('p', { class: 'muted' }, 'Range-les dans un calendrier à part, pour pouvoir les enlever d’un coup. Si tu changes de ville ou de méthode, enlève-les et recommence.'),
    h('button', { type: 'button', class: 'btn', onclick: add }, icon('calendar'), 'Ajouter mes prières')));
}

function dataSection() {
  const keep = () => {
    const name = `sakina-${dayKey()}.json`;
    if (ANDROID) ANDROID.saveCopy(name, exportData()); else shareFile(new File([exportData()], name, { type: 'application/json' }));
  };
  const file = h('input', {
    type: 'file', accept: '.json,application/json', hidden: true,
    onchange: async (e) => {
      const [picked] = e.target.files;
      e.target.value = '';
      if (!picked) return;
      try {
        if (picked.size > 2e7) throw new Error('Ce fichier n’est pas une copie de Sakina.');
        const copy = readCopy(await picked.text());
        const when = new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(copy.date));
        openPanel('Reprendre cette copie ?',
          h('p', {}, `Copie du ${when}`),
          h('p', { class: 'muted' }, 'Elle remplace les réglages et les suivis actuels de cet appareil.'),
          h('div', { class: 'panel-foot actions' },
            h('button', { type: 'button', class: 'btn primary', onclick: () => { restoreCopy(copy); location.hash = '#/prieres'; location.reload(); } }, 'Reprendre la copie'),
            h('button', { type: 'button', class: 'btn', onclick: closePanel }, 'Fermer')));
      } catch (error) { toast(error.message); }
    },
  });
  return part('Mes données', 'Prières, jeûnes, lectures, signets et réglages', h('div', { class: 'card stack' },
    h('p', {}, 'Tout reste sur cet appareil. Garde une copie avant de changer de téléphone ou de supprimer l’app.'),
    h('div', { class: 'row wrap' },
      h('button', { type: 'button', class: 'btn primary', onclick: keep }, 'Enregistrer une copie'),
      h('button', { type: 'button', class: 'btn', onclick: () => file.click() }, 'Reprendre une copie')), file));
}

const toggle = (label, hint, checked, onchange) => h('label', { class: 'setting switch' },
  h('span', {}, label, hint && h('small', { class: 'muted' }, hint)),
  h('input', { type: 'checkbox', role: 'switch', checked, onchange: (e) => onchange(e.target.checked) }));

const SOURCES = [
  ['Coran', [
    ['Texte arabe du Coran', 'Tanzil Project', 'https://tanzil.net'],
    ['Traduction du Coran', { fr: 'Muhammad Hamidullah, 1.0.5 (QuranEnc.com)', tr: 'Diyanet İşleri (tanzil.net)', en: 'Saheeh International, 1.1.2 (QuranEnc.com)', ar: '' }[LANG], LANG === 'tr' ? 'https://tanzil.net/trans/' : 'https://quranenc.com'],
    ['Couleurs du tajwid', 'quran-tajweed, CC BY 4.0', 'https://github.com/cpfair/quran-tajweed'],
    ['Récitations du Coran', 'EveryAyah, Quran.com', 'https://everyayah.com'],
  ]],
  ['Autres', [
    ['Invocations', 'Hisn al-Muslim', 'https://www.hisnmuslim.com'],
    ['Adhans', 'AlAdhan', 'https://aladhan.com'],
    ['Mosquées et carte', '© OpenStreetMap', 'https://www.openstreetmap.org/copyright'],
  ]],
];

/** Les sources, sur leur propre page. */
function renderSources(root) {
  const row = ([name, by, url]) => h('a', { class: 'link-row', href: url, target: '_blank', rel: 'noopener noreferrer' },
    h('span', {}, h('span', { class: 'muted' }, name), h('strong', {}, by)), icon('next'));
  root.replaceChildren(subHead('Sources', '#/reglages'), h('div', { class: 'narrow parts' },
    SOURCES.map(([title, rows]) => part(title, null, h('div', { class: 'links' }, rows.filter(([, by]) => by).map(row))))));
  return null;
}

export function renderSettings(root, [page] = []) {
  if (page === 'sources') return renderSources(root);
  const reader = (key) => (on) => save({ reader: { ...settings.reader, [key]: on } });

  const placeRow = h('div', { class: 'links' });
  const drawPlace = () => placeRow.replaceChildren(
    h('button', { type: 'button', class: 'link-row', onclick: () => openPanel('Changer de lieu', placePicker(() => { closePanel(); drawPlace(); })) },
      h('span', {}, h('span', { class: 'muted' }, 'Lieu'), h('strong', {}, settings.place?.name || 'À choisir')), icon('next')),
    h('button', { type: 'button', class: 'link-row', onclick: () => openMethod(drawPlace) },
      h('span', {}, h('span', { class: 'muted' }, 'Méthode de calcul'), h('strong', {}, METHODS[settings.method].name)), icon('next')));
  drawPlace();

  // Palettes toutes prêtes, puis une couleur libre.
  const palettes = h('div', { class: 'palettes', role: 'radiogroup', 'aria-label': 'Couleur' });
  const mixer = h('div', { class: 'mixer' });
  const isDark = () => document.documentElement.dataset.theme === 'dark';
  const paint = (chip, choice) => {
    const c = paletteColors(choice, isDark());
    chip.style.cssText = `background:${c.bg};border-color:${c.line}`;
    chip.replaceChildren(h('i', { style: `background:${c.accent}` }), h('i', { style: `background:${c.sunken}` }));
    return chip;
  };
  const chipOf = (choice) => paint(h('span', { class: 'palette-chip', 'aria-hidden': 'true' }), choice);

  /** Deux réglettes dessinées par l'app : le sélecteur du téléphone se fermait ou ne s'ouvrait pas. */
  const drawMixer = (chip) => {
    mixer.hidden = !isOwnColor(settings.palette);
    if (mixer.hidden) { mixer.replaceChildren(); return; }
    let [hue, strength] = ownColor(settings.palette);
    const slider = (label, max, min, value, onmove) => h('input', {
      type: 'range', class: 'range', dir: 'ltr', min, max, value, 'aria-label': label,
      oninput: (e) => { onmove(Number(e.target.value)); show(); }, onchange: () => keep(),
    });
    const hues = slider('Teinte', 359, 0, hue, (v) => { hue = v; });
    const force = slider('Intensité', 100, 10, strength, (v) => { strength = v; });
    hues.value = hue; force.value = strength; // après les bornes, sinon le navigateur arrondit
    const choice = () => `lch:${hue}:${strength}`;
    const show = () => {
      hues.style.setProperty('--track', `linear-gradient(90deg, ${RAINBOW.join(', ')})`);
      hues.style.setProperty('--thumb', vivid(hue, 100));
      force.style.setProperty('--track', `linear-gradient(90deg, ${vivid(hue, 10)}, ${vivid(hue, 100)})`);
      force.style.setProperty('--thumb', vivid(hue, strength));
      applyTheme(settings.theme, choice());
      paint(chip, choice());
    };
    const keep = () => save({ palette: choice(), ownColor: choice() });
    mixer.replaceChildren(h('label', {}, h('span', {}, 'Teinte'), hues), h('label', {}, h('span', {}, 'Intensité'), force),
      h('p', { class: 'muted' }, 'La clarté se règle toute seule, pour que les textes restent lisibles.'));
    show();
  };
  const drawPalettes = () => {
    const own = isOwnColor(settings.palette);
    const mine = own ? chipOf(settings.palette) : settings.ownColor ? chipOf(settings.ownColor) : h('span', { class: 'palette-chip any', 'aria-hidden': 'true' });
    const pickIt = (palette) => { save({ palette }); applyTheme(); drawPalettes(); };
    palettes.replaceChildren(
      ...PALETTES.map(({ id, name }) => h('button', {
        type: 'button', role: 'radio', 'aria-checked': String(settings.palette === id), onclick: () => pickIt(id),
      }, chipOf(id), h('span', {}, name))),
      h('button', {
        type: 'button', role: 'radio', 'aria-checked': String(own),
        onclick: () => { if (!isOwnColor(settings.palette)) pickIt(settings.ownColor || `lch:${ownColor(settings.palette).join(':')}`); mixer.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); },
      }, mine, h('span', {}, 'Ma couleur')));
    drawMixer(mine);
  };
  drawPalettes();

  root.replaceChildren(subHead('Réglages', '#/prieres'), h('div', { class: 'narrow parts' },
    part('Langue', 'Elle change tous les textes de l’app', languageList()),
    part('Apparence', null, h('div', { class: 'card stack' },
      segmented('Apparence', [['light', 'Clair'], ['dark', 'Sombre'], ['auto', 'Auto']], settings.theme, (theme) => { save({ theme }); applyTheme(); drawPalettes(); }),
      h('h3', {}, 'Couleur'), palettes, mixer)),
    LANG !== 'ar' && part('Lecture', 'Ce que tu veux voir à côté du texte arabe', h('div', { class: 'card stack' },
      h('div', { class: 'stack tight' }, h('span', {}, 'Explications du tajwid'), explainPicker()),
      toggle('Traduction du Coran', null, settings.reader.translation, reader('translation')),
      toggle('Phonétique du Coran', 'Prononciation approximative, en lettres latines', settings.reader.phonetic, reader('phonetic')),
      toggle('Phonétique des adhkar', null, settings.adhkarPhonetic, (adhkarPhonetic) => save({ adhkarPhonetic })))),
    part('Horaires', null, placeRow),
    !NATIVE && calendarSection(), // dans l'app installée, iOS ne propose pas d'ajouter le fichier
    ANDROID && part('Widgets et montre', null, h('div', { class: 'card stack' },
      h('p', {}, 'Touche un widget pour l’ajouter à l’écran d’accueil.'),
      h('div', { class: 'row wrap' }, [['sky', 'Ciel et prières'], ['next', 'Prochaine prière'], ['day', 'Journée de prière'], ['mini', 'Journée de prière, mini'], ['hadith', 'Hadith du jour'], ['done', 'Prières faites'], ['ramadan', 'Ramadan'], ['dhikr', 'Dhikr'], ['tajwid', 'Tajwid']].map(([id, name]) =>
        h('button', { type: 'button', class: 'chip', onclick: () => { if (!ANDROID.pinWidget(id)) toast('Appuie longtemps sur l’écran d’accueil, touche « Widgets », puis cherche Sakina.'); } }, name))),
      h('p', { class: 'muted' }, 'Sur une Galaxy Watch, l’app Sakina reçoit ta ville, tes réglages et ton suivi depuis ce téléphone.'),
      h('button', { type: 'button', class: 'btn', onclick: () => ANDROID.openAlarmSettings() }, icon('bell'), 'Vérifier les autorisations de l’adhan'))),
    NATIVE && !ANDROID && widgetsLinked() !== null && part('Widgets', null, h('div', { class: 'card stack' },
      h('p', {}, 'Appuie longtemps sur l’écran d’accueil, touche « Modifier », puis « Ajouter un widget », et cherche Sakina.'),
      h('p', { class: 'muted' }, widgetsLinked()
        ? 'Tes widgets suivent les réglages et le suivi de l’app.'
        : 'Si un widget reste vide, ou si ses heures diffèrent de l’app : appuie longtemps dessus, touche « Modifier le widget », puis choisis ta ville et ta méthode de calcul.'))),
    part('Hors connexion', null, menu([{ href: '#/coran/hors-ligne', icon: 'play', title: 'Récitations à télécharger', detail: 'Pour écouter sans internet' }, { href: '#/tafsir', icon: 'tafsir', title: 'Tafsirs à télécharger', detail: 'Le Coran est déjà dans l’app' }])),
    dataSection(),
    part('À propos', null, menu([...(!NATIVE && /Android/.test(navigator.userAgent) ? [{ href: 'telecharger.html', icon: 'tafsir', title: 'Application Android', detail: 'Avec l’adhan complet et les widgets' }] : []), { href: '#/reglages/sources', icon: 'book', title: 'Sources', detail: 'D’où viennent les textes et les sons' }, { href: `https://weiikor.github.io/sakina-web/confidentialite.html#${LANG}`, icon: 'lock', title: 'Confidentialité et contact', detail: 'Tes données restent sur ton appareil' }]))));
  return null;
}
