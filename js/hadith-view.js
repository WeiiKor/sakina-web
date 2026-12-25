// Hadith du jour : la carte de l'écran Horaires et sa page, avec l'arabe et les jours précédents.

import { h, icon, part, subHead } from './ui.js';
import { LANG, LOCALE, t } from './i18n.js';
import { settings } from './store.js';
import { dateIn } from './prayer-times.js';
import { HADITHS, hadithOf } from './hadiths.js';
import { hadithProof, L } from './salat-view.js';
import { COLLECTIONS } from './salat.js';
import { hijriText } from './calendar.js';

/** Midi UTC du jour en cours, dans le fuseau du lieu choisi : le hadith change avec les horaires. */
const noon = () => {
  const { y, m, d } = dateIn(Date.now(), settings.place?.tz || Intl.DateTimeFormat().resolvedOptions().timeZone);
  return Date.UTC(y, m - 1, d, 12);
};

export function hadithCard() {
  const [book, number, texts] = hadithOf(noon());
  return part('Hadith du jour', null, h('a', { class: 'card hadith', href: '#/prieres/hadith' },
    h('p', LANG === 'ar' ? { class: 'dhikr-ar', lang: 'ar' } : {}, L(texts)),
    h('span', { class: 'hadith-ref' }, `${L(COLLECTIONS[book])} ${number}`, icon('next'))));
}

export function hadithPage(root) {
  let back = 0;
  const draw = () => {
    const time = noon() - back * 864e5;
    const [book, number, texts] = hadithOf(time);
    const day = new Intl.DateTimeFormat(LOCALE, { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' }).format(time);
    root.replaceChildren(subHead('Hadith du jour', '#/prieres'), h('div', { class: 'narrow stack' },
      h('div', { class: 'day-nav' },
        h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Jour précédent', disabled: back >= HADITHS.length - 1, onclick: () => { back++; draw(); } }, icon('back')),
        h('button', { type: 'button', class: 'day', title: 'Revenir à aujourd’hui', onclick: () => { back = 0; draw(); } },
          h('strong', {}, back ? day : t('Aujourd’hui')), h('span', { class: 'muted' }, back ? hijriText(time) : day)),
        h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Jour suivant', disabled: !back, onclick: () => { back--; draw(); } }, icon('next'))),
      h('div', { class: 'card hadith-full' }, hadithProof({ h: texts, s: [book, number], g: 'sahih' })),
      h('p', { class: 'muted note' }, 'Hadiths d’Al-Boukhari et de Mouslim, parfois un extrait. Le texte arabe vient d’une base de hadiths. La traduction en rend le sens et n’a pas été relue par un enseignant.')));
  };
  draw();
}
