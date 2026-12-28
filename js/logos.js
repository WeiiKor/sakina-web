// Logos dessinés des rubriques, dans l'esprit de la Kaaba : de vrais objets, en aplats, avec un peu d'or.

import { svg } from './ui.js';
import { kaaba } from './kaaba.js';

const p = (d, fill, more = {}) => svg('path', { d, fill, ...more });
const line = (d, stroke, width = 0.8, more = {}) => svg('path', { d, fill: 'none', stroke, 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...more });
const GOLD = '#e6b84c';
const BRASS = '#b07c22';

/** Calendrier : un bloc de pages avec ses anneaux et un croissant. */
const calendar = () => [
  p('M-11 -7H13V11.500A2.500 2.500 0 0 1 10.500 14H-8.500A2.500 2.500 0 0 1 -11 11.500Z', '#b99a69'),
  p('M-13 -8H11V9.500A2.500 2.500 0 0 1 8.500 12H-10.500A2.500 2.500 0 0 1 -13 9.500Z', '#fbf1dc'),
  p('M-13 -3V-8.500A2.500 2.500 0 0 1 -10.500 -11H8.500A2.500 2.500 0 0 1 11 -8.500V-3Z', '#23716b'),
  p('M-13 -3H11V-1.800H-13Z', GOLD),
  ...[-7, 5].map((x) => svg('rect', { x: x - 1.2, y: -14, width: 2.4, height: 6.4, rx: 1.2, fill: GOLD, stroke: '#7d5a14', 'stroke-width': 0.6 })),
  p('M.2 .400A4.800 4.800 0 1 0 3.300 6.300A3.800 3.800 0 1 1 .2 .400Z', '#c9902a'),
  p('M4 1.200l.700 1.500 1.600.2-1.200 1.100.3 1.600L4 4.800l-1.400.8.3-1.600L1.700 2.900l1.600-.2Z', '#c9902a'),
];

/** Ramadan : une lanterne allumée. */
const lantern = () => [
  svg('circle', { cy: 2.600, r: 12.600, fill: '#ffc65a', opacity: 0.22 }),
  svg('circle', { cy: -13.300, r: 1.700, fill: 'none', stroke: BRASS, 'stroke-width': 1.200 }),
  p('M-5.600 -6C-5.600 -9.600 -1.600 -9.400 0 -12V-6Z', BRASS), p('M5.600 -6C5.600 -9.600 1.600 -9.400 0 -12V-6Z', GOLD),
  p('M-7 -6.200H7V-4.200H-7Z', '#8a5f1a'),
  p('M-6 -4.200H-2.600L-3.400 10H-6L-8.600 3Z', '#dc7f25'), p('M6 -4.200H2.600L3.400 10H6L8.600 3Z', '#f2a53c'), p('M-2.600 -4.200H2.600L3.400 10H-3.400Z', '#ffcf66'),
  p('M0 -1.500C2.400 1.800 2.500 3.400 2.500 4.600A2.500 2.500 0 0 1 -2.500 4.600C-2.500 3.400 -2.400 1.800 0 -1.500Z', '#fff6d2'),
  line('M-2.600 -4.200L-3.400 10M2.600 -4.200L3.400 10M-6 -4.200L-8.600 3L-6 10M6 -4.200L8.600 3L6 10M-8.600 3H-3.100M3.100 3H8.600', '#7d5a14', 0.9),
  p('M-7 10H7L5.400 12.800H-5.400Z', GOLD), p('M-7.200 12.800H7.200V14.800H-7.200Z', '#8a5f1a'),
];

/** Suivi : un tapis de prière et une coche. */
const rug = () => [
  line('M-9.500 -14.600V-12M-6.300 -14.600V-12M-3.100 -14.600V-12M.1 -14.600V-12M3.300 -14.600V-12M6.500 -14.600V-12M-9.500 12V14.600M-6.300 12V14.600M-3.100 12V14.600M.1 12V14.600M3.300 12V14.600M6.500 12V14.600', '#d8bd8c', 1.200),
  p('M-11 -12.500H8V12.500H-11Z', '#a63a30'), p('M-9.200 -10.700H6.200V10.700H-9.200Z', GOLD), p('M-8.300 -9.800H5.300V9.800H-8.300Z', '#7c2527'),
  p('M-6.100 8V-1.500C-6.100 -5 -3 -5.200 -1.500 -8C0 -5.200 3.100 -5 3.100 -1.500V8Z', GOLD), p('M-4.700 8V-1.200C-4.700 -3.700 -2.700 -4 -1.500 -5.900C-.3 -4 1.700 -3.700 1.700 -1.200V8Z', '#a63a30'),
  line('M-1.500 -5V-2.600', GOLD, 0.7), p('M-1.500 -2.900C-.2 -1.500 -.2 .3 -1.500 .9C-2.800 .3 -2.800 -1.500 -1.500 -2.900Z', '#ffe7a6'),
  svg('circle', { cx: 8.300, cy: 7.600, r: 6.400, fill: '#2f8055', class: 'logo-cut' }), line('M5.300 7.800L7.500 10L11.400 5.500', '#fff', 1.900),
];

const coin = (x, y) => [
  p(`M${x - 7.500} ${y}V${y + 3}A7.500 2.900 0 0 0 ${x + 7.500} ${y + 3}V${y}Z`, '#c48a22'),
  line(`M${x - 4.500} ${y + 2.700}v2M${x - 1.500} ${y + 3.300}v2M${x + 1.500} ${y + 3.300}v2M${x + 4.500} ${y + 2.700}v2`, '#8a5f1a', 0.7),
  svg('ellipse', { cx: x, cy: y, rx: 7.500, ry: 2.900, fill: '#f4c654', stroke: '#8a5f1a', 'stroke-width': 0.5 }),
];
const face = (x, y) => svg('ellipse', { cx: x, cy: y, rx: 5, ry: 1.700, fill: '#ffe08a', stroke: '#c48a22', 'stroke-width': 0.6 });

/** Zakat : deux piles de pièces d'or. */
const coins = () => [
  ...[8, 4.400, 0.800, -2.800, -6.400].flatMap((y) => coin(-5.500, y)), face(-5.500, -6.400),
  ...[9.600, 6, 2.400].flatMap((y) => coin(6.500, y)), face(6.500, 2.400),
];

/** Hadith : un livre relié, doré sur le plat, avec son marque-page. */
const book = () => [
  p('M4 9H7.600V15.500L5.800 13.800L4 15.500Z', '#b23b34'),
  p('M-8.500 7.500H11.500V12.200H-8.500A2.300 2.300 0 0 1 -8.500 7.500Z', '#f6e8cb'), line('M-7 9.400H11.200M-7 10.900H11.200', '#c9ae7d', 0.5),
  p('M-11 10V-11.500A2.500 2.500 0 0 1 -8.500 -14H11.500V8.200H-8.600A1.900 1.900 0 0 0 -8.600 12H11.500V13.200H-8.500A2.700 2.700 0 0 1 -11 10Z', '#1d5b46'),
  p('M-11 10V-11.500A2.500 2.500 0 0 1 -8.500 -14H-7V8.200H-8.600C-10 8.200 -11 9 -11 10Z', '#123f31'),
  svg('rect', { x: -4.800, y: -11.700, width: 14, height: 17.600, rx: 0.8, fill: 'none', stroke: GOLD, 'stroke-width': 0.9 }),
  p('M-1.300 -6.400H5.700V.6H-1.300Z', GOLD), p('M2.200 -7.850L7.150 -2.900L2.200 2.050L-2.750 -2.900Z', GOLD), svg('circle', { cx: 2.200, cy: -2.900, r: 1.900, fill: '#1d5b46' }),
];

const LOGOS = { kaaba: () => [kaaba(14.5)], calendar, lantern, rug, coins, book };
export const logo = (name) => svg('svg', { viewBox: '-16 -16 32 32', class: 'icon logo', 'aria-hidden': 'true' }, ...LOGOS[name]());
