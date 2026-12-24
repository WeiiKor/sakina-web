// Petites briques d'interface partagées. Tout passe par des nœuds texte : jamais de HTML externe injecté.

import { t } from './i18n.js';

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
  route: 'M20.500 3.500L3.500 10.500l7 3 3 7z',
  prayer: 'M3 18h18M6 18a6 6 0 0 1 12 0M12 5v3M4.6 9.6l2 1.6M19.4 9.6l-2 1.6M8 21.5h8',
  quran: 'M12 6.5C10 5 7 4.500 3.500 4.500v14C7 18.500 10 19 12 20.500 14 19 17 18.500 20.500 18.500v-14C17 4.500 14 5 12 6.500zM12 6.500v14',
  tajwid: 'M4 20l4.500-1 10-10a2.100 2.100 0 0 0-3-3l-10 10L4 20zM13.500 8l3 3M14 20h6',
  tafsir: 'M12 3.500v11M7.500 10.500l4.500 4.500 4.500-4.500M4 16v3.500h16V16',
  close: 'M6 6l12 12M18 6L6 18',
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

/** Sélecteur segmenté : options = [[valeur, libellé], …] */
export function segmented(label, options, current, onpick) {
  const group = h('div', { class: 'segmented', role: 'group', 'aria-label': label });
  for (const [value, text] of options) {
    group.append(h('button', {
      type: 'button',
      'aria-pressed': String(value === current),
      onclick: (e) => {
        for (const b of group.children) b.setAttribute('aria-pressed', String(b === e.currentTarget));
        onpick(value);
      },
    }, text));
  }
  return group;
}

const systemDark = matchMedia('(prefers-color-scheme: dark)');

/** 'light' (beige), 'dark' (marron foncé) ou 'auto' (suit l'appareil). */
export function applyTheme(theme) {
  const dark = theme === 'dark' || (theme === 'auto' && systemDark.matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.querySelector('meta[name=theme-color]').content = dark ? '#1e1712' : '#f4ecdf';
}
export const onSystemTheme = (fn) => systemDark.addEventListener('change', fn);

const panel = document.getElementById('panel');
const scrim = document.getElementById('scrim');
let opener = null;

/** Feuille en bas sur iPhone, volet à droite sur iPad. */
export function openPanel(title, ...content) {
  if (panel.hidden) opener = document.activeElement;
  panel.replaceChildren(
    h('header', { class: 'panel-head' },
      h('h2', { id: 'panel-title', tabindex: '-1' }, title),
      h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Fermer', onclick: closePanel }, icon('close'))),
    h('div', { class: 'panel-body' }, ...content));
  panel.hidden = scrim.hidden = false;
  document.body.classList.add('panel-open');
  panel.querySelector('h2').focus({ preventScroll: true });
}

export function closePanel() {
  if (panel.hidden) return;
  panel.hidden = scrim.hidden = true;
  panel.replaceChildren();
  document.body.classList.remove('panel-open');
  if (opener?.isConnected) opener.focus({ preventScroll: true });
}

scrim.addEventListener('click', closePanel);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePanel(); });

let toastTimer;
export function toast(message) {
  const el = document.getElementById('toast');
  el.textContent = t(message);
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3500);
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
