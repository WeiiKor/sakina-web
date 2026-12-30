// Petites briques d'interface partagées. Tout passe par des nœuds texte : jamais de HTML externe injecté.

import { t } from './i18n.js';
import { settings, save } from './store.js';
import { paletteColors } from './palette.js';

const SPOKEN = new Set(['aria-label', 'placeholder', 'title', 'label']);

export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'style') el.style.cssText = v;
    else if (k === 'value') el.value = v;
    else el.setAttribute(k, v === true ? '' : SPOKEN.has(k) ? t(v) : v);
  }
  el.append(...children.flat(Infinity).filter((c) => c != null && c !== false).map(t));
  return el;
}

export function svg(tag, attrs, ...children) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  el.append(...children);
  return el;
}
const ICONS = {
  rug: 'M7 5.500h10v13H7zM7 3.500v2M10 3.500v2M14 3.500v2M17 3.500v2M7 18.500v2M10 18.500v2M14 18.500v2M17 18.500v2M9.500 16v-4.500c0-1.500 1.500-2 2.500-3.500 1 1.500 2.500 2 2.500 3.500V16z',
  sun: 'M12 8a4 4 0 1 0 .01 0M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600l1.400 1.400M17 17l1.400 1.400M5.600 18.400l1.400-1.400M17 7l1.400-1.400',
  star: 'M12 4l2.500 5.200 5.700.8-4.100 4 1 5.700L12 17l-5.100 2.700 1-5.700-4.100-4 5.700-.8z',
  starOn: 'M12 4l2.500 5.200 5.700.8-4.100 4 1 5.700L12 17l-5.100 2.700 1-5.700-4.100-4 5.700-.8z',
  check: 'M5 12.500l4.500 4.500L19 7.500',
  pause: 'M8 6v12M16 6v12',
  repeat: 'M4 11a6 6 0 0 1 6-6h8M15 2l3 3-3 3M20 13a6 6 0 0 1-6 6H6M9 22l-3-3 3-3',
  compass: 'M12 3a9 9 0 1 0 .01 0M15.500 8.500l-2 5-5 2 2-5z',
  calendar: 'M4 6.500h16v13.500H4zM4 10.500h16M8 4v4M16 4v4',
  moon: 'M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z',
  coins: 'M12 4c4 0 7 1.200 7 2.700S16 9.400 12 9.400 5 8.200 5 6.700 8 4 12 4M5 6.700v5.300c0 1.500 3 2.700 7 2.700s7-1.200 7-2.700V6.700M5 12v5.300C5 18.800 8 20 12 20s7-1.200 7-2.700V12',
  adhkar: 'M12 4.500a7.500 7.500 0 1 0 .01 0M12 2v5M9.500 21.500l2.500-2 2.500 2M4.500 12h.01M19.500 12h.01M6.700 6.700h.01M17.300 6.700h.01M6.700 17.300h.01M17.300 17.300h.01',
  mosque: 'M3 20.500h18M5 20.500V13h14v7.500M6 13c0-4 3.500-5 6-8 2.500 3 6 4 6 8M12 5V3M10 20.500V18a2 2 0 0 1 4 0v2.500',
  quiz: 'M12 3.500a8.500 8.500 0 1 0 .01 0M9.500 9.800a2.500 2.500 0 1 1 3.600 2.200c-.8.4-1.100.9-1.100 1.700M12 16.600h.01',
  route: 'M20.500 3.500L3.500 10.500l7 3 3 7z',
  prayer: 'M3 18h18M6 18a6 6 0 0 1 12 0M12 5v3M4.6 9.6l2 1.6M19.4 9.6l-2 1.6M8 21.5h8',
  quran: 'M12 6.5C10 5 7 4.500 3.500 4.500v14C7 18.500 10 19 12 20.500 14 19 17 18.500 20.500 18.500v-14C17 4.500 14 5 12 6.500zM12 6.500v14',
  tajwid: 'M4 20l4.500-1 10-10a2.100 2.100 0 0 0-3-3l-10 10L4 20zM13.500 8l3 3M14 20h6',
  tafsir: 'M12 3.500v11M7.500 10.500l4.500 4.500 4.500-4.500M4 16v3.500h16V16',
  close: 'M6 6l12 12M18 6L6 18',
  gear: 'M4 7h9M17 7h3M15 4.500v5M4 17h3M11 17h9M9 14.500v5',
  side: 'M4 5h16v14H4zM9.500 5v14',
  expand: 'M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7',
  lock: 'M6 11h12v9.500H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3M12 14.500v2.500',
  bookmark: 'M7 4h10v16.500l-5-4-5 4z',
  bookmarkOn: 'M7 4h10v16.500l-5-4-5 4z',
  flag: 'M6 21V4M6 5h11l-2.500 4L17 13H6',
  book: 'M5 5.500A2.500 2.500 0 0 1 7.500 3H19v18H7.500A2.500 2.500 0 0 1 5 18.500zM5 18.500A2.500 2.500 0 0 1 7.500 16H19',
  back: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  bell: 'M6 10a6 6 0 0 1 12 0c0 5 2 6 2 7H4c0-1 2-2 2-7zM10 20.500a2.200 2.200 0 0 0 4 0',
  bellOn: 'M6 10a6 6 0 0 1 12 0c0 5 2 6 2 7H4c0-1 2-2 2-7zM10 20.500a2.200 2.200 0 0 0 4 0',
  play: 'M8 5.500v13l10.500-6.500z',
  stop: 'M7 7h10v10H7z',
  pin: 'M12 21c4.500-5 7-8.300 7-11.500a7 7 0 0 0-14 0C5 12.700 7.500 16 12 21zM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z',
};

export function icon(name) {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', `icon icon-${name}`);
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(NS, 'path');
  path.setAttribute('d', ICONS[name]);
  svg.append(path);
  return svg;
}

export const ar = (text, cls = '') => h('span', { lang: 'ar', dir: 'rtl', class: `ar ${cls}` }, text);

/** Texte arabe où chaque fin de verset « ۝٣ » devient un rond avec son numéro, quelle que soit la police. */
export const numbered = (text) => text.split(/(\S+\s*\u06DD[\u0660-\u0669]+[\uFD3E.،]*)/).map((x) => {
  const [, word, number, end] = /^(\S+)\s*\u06DD([\u0660-\u0669]+)(.*)$/.exec(x) || [];
  return word ? h('span', { class: 'verse-end' }, word, h('span', { class: 'ayah-num' }, number), end) : x; // le rond reste avec son dernier mot
});

/** En-tête d'une rubrique : titre, éléments propres à la page, puis accès aux réglages. */
export const mainHead = (title, ...extra) => h('header', { class: 'page-head' }, h('h1', {}, title),
  h('div', { class: 'head-actions' }, ...extra, h('a', { class: 'icon-btn round', href: '#/reglages', 'aria-label': 'Réglages' }, icon('gear'))));

/** Retour : vers la page d'où l'on vient (voir app.js), sinon vers `back`. */
export const backLink = (back, label = 'Retour') => h('a', { class: 'icon-btn round back', href: back, 'data-back': '', 'aria-label': label }, icon('back'));

/** En-tête d'une page secondaire. */
export const subHead = (title, back) => h('header', { class: 'page-head sub' }, backLink(back), h('h1', {}, title));

/** Partie d'une page, avec un titre qui la sépare nettement de la précédente. */
export const part = (title, hint, ...content) => h('section', { class: 'part' },
  h('header', { class: 'part-head' }, h('h2', {}, title), hint && h('p', { class: 'muted' }, hint)), ...content);

/** Sommaire : une ligne par page. rows = [{ href, icon, title, detail, count }] */
export const menu = (rows) => h('ul', { class: 'menu' }, rows.map((r) => h('li', {}, h('a', { href: r.href, ...(r.href.startsWith('https:') && { target: '_blank', rel: 'noopener noreferrer' }) },
  r.icon && h('span', { class: 'menu-icon' }, icon(r.icon)),
  h('span', { class: 'menu-text' }, h('strong', {}, r.title), r.detail && h('span', { class: 'muted' }, r.detail)),
  r.count != null && h('span', { class: 'muted num' }, String(r.count)), icon('next')))));

// Dernière place du curseur de chaque sélecteur : si la page se redessine, il glisse depuis là.
const thumbs = new Map();

/** Sélecteur segmenté : options = [[valeur, libellé], …] */
export function segmented(label, options, current, onpick) {
  const thumb = h('span', { class: 'seg-thumb', 'aria-hidden': 'true' });
  const group = h('div', { class: 'segmented', role: 'group', 'aria-label': label }, thumb);
  const place = (smooth) => {
    const on = group.querySelector('[aria-pressed="true"]');
    thumb.style.opacity = on ? 1 : 0;
    if (!on?.offsetWidth) return;
    const put = (x, w) => { thumb.style.transform = `translateX(${x}px)`; thumb.style.width = `${w}px`; };
    const before = thumbs.get(label);
    if (!smooth) {
      thumb.style.transition = 'none';
      if (before && Date.now() - before.at < 500 && before.n === options.length) { put(before.x, before.w); thumb.offsetWidth; thumb.style.transition = ''; } // eslint-disable-line
    } else thumb.style.transition = '';
    put(on.offsetLeft, on.offsetWidth);
    thumbs.set(label, { x: on.offsetLeft, w: on.offsetWidth, n: options.length, at: smooth ? Date.now() : before?.at || 0 });
  };
  const buttons = options.map(([value, text]) => h('button', {
    type: 'button',
    'aria-pressed': String(value === current),
    onclick: (e) => {
      for (const b of buttons) b.setAttribute('aria-pressed', String(b === e.currentTarget));
      const from = thumbs.get(label);
      if (from) from.at = Date.now();
      place(true);
      if (from) thumbs.set(label, { ...from, at: Date.now() });
      onpick(value);
      if (group.isConnected) place(true);
    },
  }, text));
  group.append(...buttons);
  let first = true;
  new ResizeObserver(() => { place(!first && Date.now() - (thumbs.get(label)?.at || 0) < 400); first = false; }).observe(group);
  return group;
}

const systemDark = matchMedia('(prefers-color-scheme: dark)');

/** theme : 'light', 'dark' ou 'auto' (suit l'appareil). palette : voir palette.js. */
export function applyTheme(theme = settings.theme, palette = settings.palette) {
  const dark = theme === 'dark' || (theme === 'auto' && systemDark.matches);
  const root = document.documentElement;
  const colors = paletteColors(palette, dark);
  root.dataset.theme = dark ? 'dark' : 'light';
  for (const [name, value] of Object.entries(colors)) root.style.setProperty(`--${name}`, value);
  document.querySelector('meta[name=theme-color]').content = colors.bg;
  window.SakinaAndroid?.setColors(dark, colors.bg);
}
export const onSystemTheme = (fn) => systemDark.addEventListener('change', fn);

const panel = document.getElementById('panel');
const scrim = document.getElementById('scrim');
let opener = null;

const CLOSE_MS = 240;
let closing = 0;

/** Feuille en bas sur iPhone, volet à droite sur iPad. */
export function openPanel(title, ...content) {
  const wasOpen = !panel.hidden && !closing;
  clearTimeout(closing);
  closing = 0;
  if (!wasOpen) opener = document.activeElement;
  panel.style.transform = '';
  panel.classList.remove('closing');
  scrim.classList.remove('closing');
  panel.replaceChildren(
    h('header', { class: 'panel-head' },
      h('h2', { id: 'panel-title', tabindex: '-1' }, title),
      h('button', { type: 'button', class: 'icon-btn round', 'aria-label': 'Fermer', onclick: closePanel }, icon('close'))),
    h('div', { class: wasOpen ? 'panel-body swap' : 'panel-body' }, ...content));
  panel.scrollTop = 0;
  panel.hidden = scrim.hidden = false;
  document.body.classList.add('panel-open');
  panel.querySelector('h2').focus({ preventScroll: true });
}

export function closePanel() {
  if (panel.hidden || closing) return;
  panel.classList.add('closing');
  scrim.classList.add('closing');
  document.body.classList.remove('panel-open');
  closing = setTimeout(() => {
    closing = 0;
    panel.hidden = scrim.hidden = true;
    panel.classList.remove('closing');
    scrim.classList.remove('closing');
    panel.style.transform = '';
    panel.replaceChildren();
  }, CLOSE_MS);
  if (opener?.isConnected) opener.focus({ preventScroll: true });
}

// Tirer la feuille vers le bas, par son en-tête, la ferme.
let drag = null;
panel.addEventListener('pointerdown', (e) => {
  if (!e.target.closest('.panel-head') || e.target.closest('button') || innerWidth >= 700) return;
  drag = { y: e.clientY, at: Date.now(), by: 0 };
  panel.setPointerCapture(e.pointerId);
  panel.classList.add('dragging');
});
panel.addEventListener('pointermove', (e) => {
  if (!drag) return;
  drag.by = Math.max(0, e.clientY - drag.y);
  panel.style.transform = `translateY(${drag.by}px)`;
});
const drop = () => {
  if (!drag) return;
  const { by, at } = drag;
  drag = null;
  panel.classList.remove('dragging');
  if (by > 110 || (by > 30 && by / (Date.now() - at) > 0.5)) closePanel(); else panel.style.transform = '';
};
panel.addEventListener('pointerup', drop);
panel.addEventListener('pointercancel', drop);

// Encadrés dépliables : la hauteur s'anime au lieu de sauter.
const calm = matchMedia('(prefers-reduced-motion: reduce)');
document.addEventListener('click', (e) => {
  const summary = e.target.closest?.('summary');
  const box = summary?.parentElement;
  if (!box || calm.matches || e.defaultPrevented) return;
  e.preventDefault();
  if (box.dataset.moving) return;
  const from = box.offsetHeight;
  const opening = !box.open;
  const css = getComputedStyle(box);
  const shut = summary.offsetHeight + parseFloat(css.paddingTop) + parseFloat(css.paddingBottom) + parseFloat(css.borderTopWidth) + parseFloat(css.borderBottomWidth);
  box.dataset.moving = opening ? 'open' : 'close';
  const run = () => {
    box.style.overflow = 'hidden';
    const move = box.animate({ height: [`${from}px`, `${opening ? box.offsetHeight : shut}px`] }, { duration: 260, easing: 'cubic-bezier(0.22, 0.8, 0.26, 1)' });
    move.onfinish = move.oncancel = () => { if (!opening) box.open = false; box.style.overflow = ''; delete box.dataset.moving; };
  };
  if (opening) { box.open = true; requestAnimationFrame(() => requestAnimationFrame(run)); } else run();
});

scrim.addEventListener('click', closePanel);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePanel(); });

let toastTimer;
/** Message bref. undo : fonction du bouton « Annuler ». */
export function toast(message, undo) {
  const el = document.getElementById('toast');
  el.replaceChildren(h('span', {}, message), undo ? h('button', { type: 'button', onclick: () => { el.classList.remove('show'); undo(); } }, 'Annuler') : '');
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), undo ? 7000 : 3500);
}
document.addEventListener('save-failed', () => toast('Enregistrement impossible : la mémoire de l’appareil est pleine.'));

/** Fait une action qui efface quelque chose, et propose de l'annuler. keys : réglages concernés. */
export function undoable(message, keys, action, refresh = () => {}) {
  const before = structuredClone(Object.fromEntries(keys.map((k) => [k, settings[k]])));
  const page = location.hash;
  action();
  toast(message, () => { save(before); if (location.hash === page) refresh(); });
}

export const loading = (text = 'Chargement…') => h('p', { class: 'state', role: 'status' }, text);

export const failure = (text, retry) => h('div', { class: 'state' },
  h('p', {}, text),
  h('button', { type: 'button', class: 'btn', onclick: retry }, 'Réessayer'));

export async function fetchJSON(url, { timeout = 30000, signal, ...options } = {}) {
  const ctrl = new AbortController();
  const abort = () => ctrl.abort();
  const timer = setTimeout(abort, timeout);
  signal?.addEventListener('abort', abort, { once: true });
  if (signal?.aborted) abort();
  try {
    const res = await fetch(url, { ...options, signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', abort);
  }
}

/** Recherche tolérante aux accents, tirets et apostrophes. */
export const fold = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
