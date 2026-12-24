import { h, icon, closePanel, applyTheme, onSystemTheme } from './ui.js';
import { settings } from './store.js';
import { LANG, RTL, t, localizeContent } from './i18n.js';
import { PRAYERS, METHODS } from './prayer-times.js';
import { installColors, RULES, CATEGORIES } from './tajwid-rules.js';
import { renderAdhkar } from './adhkar-view.js';
import { renderPrayer } from './prayer-view.js';
import { renderSalat } from './salat-view.js';
import { renderMosques } from './mosques-view.js';
import { renderQuran } from './quran-view.js';
import { renderTajwid } from './tajwid-view.js';
import { renderLibrary } from './tafsir-view.js';
import { updateBadge } from './revision-view.js';
import { NATIVE } from './native.js';
import { startAlerts } from './alerts.js';
import { showBanner } from './alerts-view.js';

const TABS = [
  { id: 'prieres', label: 'Horaires', icon: 'prayer', render: renderPrayer },
  { id: 'priere', label: 'Prière', icon: 'rug', render: renderSalat },
  { id: 'mosquees', label: 'Mosquées', icon: 'mosque', render: renderMosques },
  { id: 'coran', label: 'Coran', icon: 'quran', render: renderQuran },
  { id: 'adhkar', label: 'Adhkar', icon: 'adhkar', render: renderAdhkar },
  { id: 'tajwid', label: 'Tajwid', icon: 'tajwid', render: renderTajwid },
  { id: 'tafsir', label: 'Tafsir', icon: 'tafsir', render: renderLibrary },
];

const nav = document.getElementById('nav');
const view = document.getElementById('view');
let cleanup = null;

document.documentElement.lang = LANG;
document.documentElement.dir = RTL ? 'rtl' : 'ltr';
localizeContent({ prayers: PRAYERS, methods: METHODS, rules: RULES, categories: CATEGORIES });
applyTheme(settings.theme);
onSystemTheme(() => applyTheme(settings.theme));
installColors();
nav.append(
  h('p', { class: 'brand' }, 'Sakina'),
  ...TABS.map((t) => h('a', { href: `#/${t.id}`, 'data-tab': t.id }, icon(t.icon), h('span', {}, t.label))));

function route() {
  const [id, ...params] = location.hash.replace(/^#\/?/, '').split('/');
  const tab = TABS.find((t) => t.id === id) || TABS[0];
  cleanup?.();
  closePanel();
  for (const a of nav.querySelectorAll('a')) {
    if (a.dataset.tab === tab.id) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
  updateBadge();
  document.title = `${t(tab.label)} · Sakina`;
  view.className = '';
  view.replaceChildren();
  scrollTo(0, 0);
  cleanup = tab.render(view, params) || null;
}

addEventListener('hashchange', route);
route();
startAlerts(showBanner);

if ('serviceWorker' in navigator && !NATIVE) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
  // Une notification touchée ouvre la page concernée.
  navigator.serviceWorker.addEventListener('message', (e) => {
    if (typeof e.data?.open === 'string' && e.data.open.startsWith('#/')) location.hash = e.data.open;
  });
}
