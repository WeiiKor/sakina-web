import { h, toast, openPanel, loading, failure } from './ui.js';
import { settings, save } from './store.js';
import { LANG, LOCALE, t as tr } from './i18n.js';
import { downloadQuran, savedSurahCount } from './quran.js';
import {
  TAFSIRS, LANG_NAMES, isInstalled, getTafsir, downloads, onDownload,
  installTafsir, cancelInstall, removeTafsir,
} from './tafsir.js';

const size = (bytes) => bytes < 1e6
  ? `${Math.round(bytes / 1e3)} ko`
  : `${(bytes / 1e6).toLocaleString(LOCALE, { maximumFractionDigits: 1 })} Mo`;

const langAttrs = (lang) => (lang === 'ar' ? { lang: 'ar', dir: 'rtl', class: 'ar' } : { lang });

async function install(t) {
  try {
    await installTafsir(t.slug);
    save({ tafsir: t.slug });
    toast('Tafsir disponible hors ligne.');
  } catch (e) {
    toast(e.name === 'AbortError'
      ? 'Téléchargement interrompu. Il reprendra où il en était.'
      : 'Le téléchargement a échoué. Vérifie la connexion, puis relance : il reprendra où il en était.');
  }
}

function moduleActions(t) {
  const job = downloads.get(t.slug);
  if (job) {
    return [
      h('progress', { max: 114, value: job.done, 'aria-label': 'Progression du téléchargement' }),
      h('span', { class: 'muted num' }, `${job.done} / 114`),
      h('button', { type: 'button', class: 'btn quiet', onclick: () => cancelInstall(t.slug) }, 'Interrompre'),
    ];
  }
  if (isInstalled(t.slug)) {
    const active = settings.tafsir === t.slug;
    let armed = false;
    return [
      h('span', { class: 'muted num' }, size(settings.installed[t.slug].bytes)),
      h('button', {
        type: 'button', class: 'btn quiet danger',
        onclick: async (e) => {
          if (!armed) { armed = true; e.currentTarget.textContent = tr('Confirmer la suppression'); return; }
          await removeTafsir(t.slug);
          toast('Tafsir supprimé de l’appareil.');
        },
      }, 'Supprimer'),
      active
        ? h('span', { class: 'tag' }, 'Par défaut')
        : h('button', { type: 'button', class: 'btn', onclick: () => { save({ tafsir: t.slug }); document.dispatchEvent(new Event('tafsir-default')); } }, 'Utiliser'),
    ];
  }
  return [
    h('span', { class: 'muted num' }, size(t.mo * 1e6)),
    h('button', { type: 'button', class: 'btn', onclick: () => install(t) }, 'Télécharger'),
  ];
}

function moduleRow(t) {
  const { class: cls = '', ...attrs } = langAttrs(t.lang);
  return h('li', { class: 'module', 'data-slug': t.slug },
    h('div', { class: 'module-info' },
      h('h3', { ...attrs, class: cls }, t.name),
      h('p', { ...attrs, class: `${cls} muted` }, t.by),
      h('p', { class: 'muted' }, t.level),
      t.notice && h('p', { class: 'muted' }, 'Traduction automatique, non relue')),
    h('div', { class: 'module-actions' }, moduleActions(t)));
}

function quranModule() {
  const actions = h('div', { class: 'module-actions' });
  const draw = async () => {
    const count = await savedSurahCount().catch(() => 0);
    actions.replaceChildren(count === 114
      ? h('span', { class: 'tag' }, 'Disponible hors ligne')
      : h('button', {
        type: 'button', class: 'btn',
        onclick: async (e) => {
          const button = e.currentTarget;
          button.disabled = true;
          button.textContent = tr('Téléchargement…');
          try { await downloadQuran(); toast('Coran disponible hors ligne.'); } catch { toast('Le téléchargement a échoué. Vérifie la connexion, puis réessaie.'); }
          draw();
        },
      }, 'Télécharger'));
  };
  draw();
  return h('li', { class: 'module' },
    h('div', { class: 'module-info' },
      h('h3', {}, 'Le Coran complet'),
      h('p', { class: 'muted' }, LANG === 'tr' ? 'Osmanî hat, tecvid ve Diyanet İşleri meali' : 'Texte uthmani, tajwid et traduction de Muhammad Hamidullah')),
    actions);
}

export function renderLibrary(root) {
  root.append(
    h('header', { class: 'page-head' }, h('h1', {}, 'Tafsir')),
    h('p', { class: 'muted note' }, 'Choisis les commentaires à garder sur l’appareil. Pour lire celui d’un verset, touche « Tafsir » sous ce verset dans le Coran.'),
    h('section', {}, h('h2', {}, 'Texte'), h('ul', { class: 'modules' }, quranModule())),
    ...[...new Set([LANG, 'ar', 'fr', 'tr', 'en'])].map((lang) => h('section', {},
      h('h2', {}, LANG_NAMES[lang]),
      h('ul', { class: 'modules' }, TAFSIRS.filter((t) => t.lang === lang).map(moduleRow)))),
  );

  const redraw = (slug) => {
    const t = TAFSIRS.find((x) => x.slug === slug);
    root.querySelector(`[data-slug="${slug}"]`)?.replaceWith(moduleRow(t));
  };
  const redrawAll = () => TAFSIRS.forEach((t) => isInstalled(t.slug) && redraw(t.slug));
  const off = onDownload((slug) => { redraw(slug); if (!downloads.has(slug)) redrawAll(); });
  document.addEventListener('tafsir-default', redrawAll);
  return () => { off(); document.removeEventListener('tafsir-default', redrawAll); };
}

/** Volet de lecture : un verset et son commentaire. */
export function openTafsir(surah, verse) {
  const ayah = Number(verse.key.split(':')[1]);
  const body = h('div', { class: 'tafsir-text' });
  let request = 0;

  const show = async (slug) => {
    const mine = ++request;
    const t = TAFSIRS.find((x) => x.slug === slug) || TAFSIRS[0];
    body.replaceChildren(loading());
    try {
      const found = await getTafsir(t.slug, surah.id, ayah);
      if (mine !== request) return;
      if (!found) {
        body.replaceChildren(h('p', { class: 'state' }, 'Ce tafsir ne commente pas ce verset.'));
        return;
      }
      body.replaceChildren(
        ...(t.notice ? [h('p', { class: 'warning' }, t.notice)] : []),
        ...(found.ayah === ayah ? [] : [h('p', { class: 'muted note' }, `Ce verset n’a pas de commentaire séparé. Voici celui du verset ${found.ayah}, juste avant lui.`)]),
        ...found.text.split(/\n+/).map((p) => h('p', { ...langAttrs(t.lang), dir: 'auto' }, p)));
    } catch {
      if (mine === request) body.replaceChildren(failure('Tafsir inaccessible sans connexion. Télécharge-le dans la rubrique Tafsir pour le lire hors ligne.', () => show(slug)));
    }
  };

  const option = (t) => h('option', { value: t.slug }, `${t.name} · ${tr(LANG_NAMES[t.lang])}`);
  const here = TAFSIRS.filter((t) => isInstalled(t.slug));
  const online = TAFSIRS.filter((t) => !isInstalled(t.slug));
  const picker = h('select', {
    class: 'field', 'aria-label': 'Choisir le tafsir',
    onchange: (e) => { save({ tafsir: e.target.value }); show(e.target.value); },
  },
  here.length > 0 && h('optgroup', { label: 'Sur l’appareil' }, here.map(option)),
  online.length > 0 && h('optgroup', { label: 'En ligne' }, online.map(option)));
  picker.value = settings.tafsir;

  openPanel(`${surah.name}, verset ${ayah}`,
    picker,
    verse.meaning && h('blockquote', {}, verse.meaning),
    body);
  show(settings.tafsir);
}
