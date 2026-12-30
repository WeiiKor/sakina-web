import { h, icon, closePanel, applyTheme, onSystemTheme } from './ui.js';
import { settings, save } from './store.js';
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
import { renderSettings } from './settings-view.js';
import { dayKey } from './progress.js';
import { startWidgets } from './widget.js';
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
applyTheme();
onSystemTheme(() => applyTheme());
installColors();
/** iPad : réduit le menu de gauche aux icônes, pour laisser la place au contenu. */
function sideButton() {
  const draw = () => { document.documentElement.classList.toggle('rail', settings.rail); button.setAttribute('aria-expanded', String(!settings.rail)); button.setAttribute('aria-label', t(settings.rail ? 'Ouvrir le menu' : 'Réduire le menu')); };
  const button = h('button', { type: 'button', class: 'icon-btn', onclick: () => { save({ rail: !settings.rail }); draw(); movePill(false); } }, icon('side'));
  draw();
  return button;
}
const pill = h('span', { class: 'nav-pill', 'aria-hidden': 'true' });
nav.append(pill,
  h('div', { class: 'brand' }, h('span', {}, 'Sakina'), sideButton()),
  ...TABS.map((x) => h('a', { href: `#/${x.id}`, 'data-tab': x.id }, icon(x.icon), h('span', {}, x.label))));

const wide = matchMedia('(min-width: 700px)');

/** Place le repère de la barre sous la rubrique ouverte. */
function movePill(smooth = true) {
  const link = nav.querySelector('[aria-current]');
  pill.style.opacity = link ? 1 : 0;
  if (!link) return;
  pill.style.transition = smooth ? '' : 'none';
  const x = wide.matches ? link.offsetLeft : link.offsetLeft + link.offsetWidth / 2 - pill.offsetWidth / 2;
  pill.style.transform = `translate(${x}px, ${wide.matches ? link.offsetTop : 0}px)`;
}
new ResizeObserver(() => movePill(false)).observe(nav);

/* Déplacements entre pages : on avance, on revient, ou on change de rubrique. */
const scrolls = new Map(); // hauteur de lecture de chaque page, rendue au retour
let here = null;           // { hash, tab, depth }
let settle = null;
const parents = new Map(); // page d'où l'on est entré dans chaque page
let goingBack = false;

addEventListener('click', (e) => {
  const link = e.target.closest?.('[data-back]');
  if (!link || e.ctrlKey || e.metaKey) return;
  e.preventDefault();
  goingBack = true;
  const target = parents.get(location.hash) || link.getAttribute('href');
  if (target === location.hash) goingBack = false; else location.hash = target;
});

function enter(kind) {
  settle?.();
  view.classList.add('entering', kind);
  let timer;
  const done = () => { clearTimeout(timer); watch.disconnect(); view.classList.remove('entering', kind); settle = null; };
  // Le contenu peut arriver après un chargement : l'entrée attend qu'il soit là.
  const arm = () => { if (view.querySelector(':scope > .state[role=status]')) return; clearTimeout(timer); timer = setTimeout(done, 420); };
  const watch = new MutationObserver(arm);
  watch.observe(view, { childList: true });
  settle = done;
  arm();
}

function restoreScroll(top) {
  const until = Date.now() + 1500;
  const attempt = () => {
    if (scrollY > 0) return; // l'utilisateur a déjà bougé, ou la page s'est placée seule
    if (document.documentElement.scrollHeight >= top + innerHeight * 0.6) { scrollTo(0, top); return; }
    if (Date.now() < until) requestAnimationFrame(attempt);
  };
  attempt();
}

function route() {
  const { hash } = location;
  if (here) scrolls.set(here.hash, scrollY);
  const [id, ...params] = hash.replace(/^#\/?/, '').split('/');
  const settingsPage = id === 'reglages';
  const tab = TABS.find((x) => x.id === id) || TABS[0];
  // Sur iPhone, le Tafsir n'a pas sa place dans la barre : il dépend du Coran.
  const marked = settingsPage ? '' : tab.id === 'tafsir' && !wide.matches ? 'coran' : tab.id;
  const now = { hash, tab: settingsPage ? 'reglages' : tab.id, depth: (settingsPage ? 9 : 0) + params.filter(Boolean).length };
  const kind = !here ? 'fade' : goingBack || (settingsPage && here.tab === 'reglages' && now.depth < here.depth) ? 'pop' : settingsPage ? 'push' : here.tab === 'reglages' ? 'pop' : here.tab !== now.tab ? 'fade' : now.depth > here.depth ? 'push' : now.depth < here.depth ? 'pop' : 'fade';

  if (here && kind !== 'pop' && here.hash !== hash && (here.tab !== now.tab || here.depth < now.depth)) parents.set(hash, here.hash || '#/prieres');
  goingBack = false;
  cleanup?.();
  closePanel();
  for (const a of nav.querySelectorAll('a')) {
    if (a.dataset.tab === marked) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
  movePill(Boolean(here));
  updateBadge();
  document.title = `${t(settingsPage ? (params[0] === 'sources' ? 'Sources' : 'Réglages') : tab.label)} · Sakina`;
  settle?.();
  view.className = '';
  view.replaceChildren();
  scrollTo(0, 0);
  here = now;
  cleanup = settingsPage ? renderSettings(view, params) : tab.render(view, params) || null;
  if (kind === 'pop' && scrolls.get(hash)) restoreScroll(scrolls.get(hash));
  enter(kind);
}

addEventListener('hashchange', route);
route();

// App restée ouverte d'un jour à l'autre : la page se remet au bon jour, sans fermer un volet en cours.
let day = dayKey();
const newDay = () => {
  if (document.hidden || day === dayKey() || document.body.classList.contains('panel-open')) return;
  day = dayKey();
  const top = scrollY;
  route();
  restoreScroll(top);
};
document.addEventListener('visibilitychange', newDay);
setInterval(newDay, 30000);
startAlerts(showBanner);
startWidgets();

// Ni zoom au double appui, ni zoom à deux doigts : la taille du texte se règle avec A− et A+.
document.addEventListener('gesturestart', (e) => { if (!e.target.closest?.('.map')) e.preventDefault(); });
document.addEventListener('dblclick', (e) => { if (!e.target.closest?.('.map')) e.preventDefault(); });

if ('serviceWorker' in navigator && !NATIVE) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
  // Une notification touchée ouvre la page concernée.
  navigator.serviceWorker.addEventListener('message', (e) => {
    if (typeof e.data?.open === 'string' && e.data.open.startsWith('#/')) location.hash = e.data.open;
  });
}
