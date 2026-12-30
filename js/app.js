// Orée — démarrage, coquille, navigation, thème et langue.
import * as store from './store.js';
import { t, lang } from './i18n.js';
import { icon } from './icons.js';
import { esc, sheet, closeSheet, toast } from './ui.js';
import * as F from './forms.js';
import * as home from './views/home.js';
import * as sections from './views/sections.js';
import * as settingsView from './views/settings.js';
import * as finance from './views/finance.js';
import * as bank from './bank.js';
import { loadDemo } from './demo.js';
import { SECTION, sectionColor } from './theme.js';

const NAV = ['home', 'planning', 'personal', 'work', 'finance', 'health', 'goals', 'vision', 'learning', 'travel', 'reviews'];
const TABS = ['home', 'planning', 'finance', 'health'];

const app = document.getElementById('app');
let route = 'home';

// ---------- Thème ----------
const mqDark = matchMedia('(prefers-color-scheme: dark)');
function applyTheme() {
  const pref = store.settings().theme;
  const theme = pref === 'auto' ? (mqDark.matches ? 'dark' : 'light') : pref;
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#000000' : '#F2F2F7';
  document.documentElement.lang = lang();
  try { localStorage.setItem('oree-theme', JSON.stringify(pref)); } catch {}
}
mqDark.addEventListener('change', applyTheme);

// ---------- Navigation ----------
function parseRoute() {
  const r = location.hash.replace(/^#\/?/, '') || 'home';
  return NAV.includes(r) || r === 'settings' ? r : 'home';
}

function go(r) {
  if (location.hash !== `#/${r}`) location.hash = `#/${r}`;
  else render();
}

const pill = (r, size = '') => `<span class="pill ${size}" style="--pc:${sectionColor(r)}">${icon(SECTION[r].icon)}</span>`;

function sideLink(r) {
  return `<a href="#/${r}" class="side-link" style="--sc:${sectionColor(r)}" ${r === route ? 'aria-current="page"' : ''}>${pill(r, 'sm')}<span>${t(`nav.${r}`)}</span></a>`;
}

function tab(r) {
  return `<a href="#/${r}" class="tab" style="--tc:${sectionColor(r)}" ${r === route ? 'aria-current="page"' : ''}>${icon(SECTION[r].icon)}<span>${t(`nav.${r}`)}</span></a>`;
}

function navbar() {
  const initial = (store.settings().name || '').trim().charAt(0).toUpperCase();
  const left = route === 'home'
    ? `<button type="button" class="text-btn" data-action="${home.isEditing() ? 'customize-done' : 'customize'}">${t(home.isEditing() ? 'home.done' : 'home.edit')}</button>`
    : '';
  return `<header class="navbar" id="navbar">
    <div class="navbar-side">${left}</div>
    <span class="navbar-title" aria-hidden="true">${t(`nav.${route}`)}</span>
    <div class="navbar-side right">
      <button type="button" class="round-btn" data-action="quick-add" aria-label="${t('home.add')}">${icon('plus')}</button>
      ${route !== 'settings' ? `<a href="#/settings" class="avatar" aria-label="${t('nav.settings')}">${initial ? esc(initial) : icon('settings')}</a>` : ''}
    </div>
  </header>`;
}

function shell() {
  const main = ['home', 'planning', 'finance', 'health', 'goals'];
  const more = NAV.filter((r) => !main.includes(r));
  return `
  <aside class="sidebar" aria-label="${t('nav.main')}">
    <a href="#/home" class="side-brand" aria-label="Orée">${brandMark()}<span>Orée</span></a>
    <nav class="side-nav">${main.map(sideLink).join('')}<div class="side-sep"></div>${more.map(sideLink).join('')}</nav>
    <div class="side-foot">${sideLink('settings')}</div>
  </aside>
  <div class="page" style="--accent:${sectionColor(route)}">
    ${navbar()}
    <main id="main" tabindex="-1" data-section="${route}">
      ${store.hasDemo() ? `<div class="demo-banner" role="note"><span class="tag-demo">${t('demo')}</span><span>${t('demo.banner')}</span>
        <button type="button" class="text-btn" data-action="demo-clear">${t('set.demoClear')}</button></div>` : ''}
      ${view()}
    </main>
  </div>
  <nav class="tabbar" aria-label="${t('nav.main')}">
    ${TABS.map(tab).join('')}
    <button type="button" class="tab" data-action="menu" aria-haspopup="dialog">${icon('menu')}<span>${t('nav.more')}</span></button>
  </nav>`;
}

// Monogramme : soleil levant sur l'horizon, en dégradé corail.
function brandMark() {
  return `<svg class="brand-mark" viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><defs><linearGradient id="bm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--c-coral)"/><stop offset="1" stop-color="var(--c-orange)"/></linearGradient></defs>
    <rect width="32" height="32" rx="8" fill="url(#bm)"/><path d="M8 21a8 8 0 0 1 16 0" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M6 24.5h20" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>`;
}

function view() {
  if (route === 'home') return home.render();
  if (route === 'settings') return settingsView.render();
  if (route === 'finance') return finance.render();
  return sections.render(route);
}

// ---------- Rendu (préserve le focus et le défilement) ----------
function render() {
  const active = document.activeElement;
  const focusKey = active?.id || (active?.closest('[data-form]') ? `form:${active.closest('[data-form]').dataset.form}` : null);
  const sel = active && 'selectionStart' in active ? [active.selectionStart, active.selectionEnd] : null;
  const scrollY = window.scrollY;

  app.innerHTML = shell();
  const main = document.getElementById('main');
  if (route === 'home') home.mount(main);
  if (route === 'settings') settingsView.mount(main);
  if (route === 'finance') finance.mount(main);
  watchNavbar();

  if (focusKey) {
    const el = focusKey.startsWith('form:') ? main.querySelector(`[data-form="${focusKey.slice(5)}"] input`) : document.getElementById(focusKey);
    if (el) { el.focus({ preventScroll: true }); if (sel && el.setSelectionRange) try { el.setSelectionRange(...sel); } catch {} }
  }
  window.scrollTo(0, scrollY);
}

// Le titre compact apparaît dans la barre quand le grand titre sort de l'écran (comme iOS).
let navObserver = null;
function watchNavbar() {
  navObserver?.disconnect();
  const bar = document.getElementById('navbar');
  const title = document.querySelector('.large-title');
  if (!bar || !title || !('IntersectionObserver' in window)) return;
  navObserver = new IntersectionObserver(([e]) => bar.classList.toggle('is-stuck', !e.isIntersecting), { rootMargin: '-56px 0px 0px 0px' });
  navObserver.observe(title);
}

let frame = 0;
const scheduleRender = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(render); };

// ---------- Menu des sections (téléphone) ----------
function openMenu() {
  const dlg = sheet({
    title: t('nav.sections'),
    footerless: true,
    body: `<nav class="menu-grid">${[...NAV, 'settings'].map((r) => `<a href="#/${r}" class="menu-item" ${r === route ? 'aria-current="page"' : ''}>${pill(r)}<span>${t(`nav.${r}`)}</span></a>`).join('')}</nav>`,
  });
  dlg.querySelector('.menu-grid').addEventListener('click', (e) => { if (e.target.closest('a')) closeSheet(); });
}

// ---------- Premier lancement ----------
function onboarding() {
  sheet({
    title: t('ob.title'),
    submitLabel: t('ob.start'),
    body: `<p class="sheet-lead">${t('ob.text')}</p>`,
    fields: [
      { name: 'name', label: t('ob.name'), hint: t('ob.optional'), maxlength: 40, autocomplete: 'given-name' },
      { name: 'lang', label: 'Langue / Language', type: 'segmented', options: [{ value: 'fr', label: 'Français' }, { value: 'en', label: 'English' }] },
      { name: 'demo', label: t('ob.demo'), type: 'segmented', options: [{ value: 'no', label: lang() === 'fr' ? 'Non' : 'No' }, { value: 'yes', label: lang() === 'fr' ? 'Oui' : 'Yes' }] },
    ],
    values: { lang: lang(), demo: 'no' },
    onSubmit: (d) => {
      store.setSettings({ name: d.name, lang: d.lang, onboarded: true });
      if (d.demo === 'yes') loadDemo();
    },
  });
  // Fermer sans valider vaut aussi « commencer ».
  const dlg = document.querySelector('dialog.sheet');
  dlg?.addEventListener('close', () => { if (!store.settings().onboarded) store.setSettings({ onboarded: true }); });
}

// ---------- Événements globaux ----------
const ctx = {
  rerender: scheduleRender,
  customizeHome: () => { home.startCustomizing(); go('home'); },
};

app.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const action = el.dataset.action;
  if (action === 'go') return go(el.dataset.route);
  if (action === 'quick-add') return F.quickAdd(go);
  if (action === 'menu') return openMenu();
  if (action === 'demo-clear') { store.clearDemo(); toast(t('set.demoCleared')); return; }
  if (home.handleAction(action, el, ctx)) return;
  if (finance.handleAction(action, el, ctx)) return;
  if (sections.handleAction(action, el, ctx)) return;
  settingsView.handleAction(action, el, ctx);
});

app.addEventListener('submit', (e) => {
  const form = e.target.closest('[data-form]');
  if (!form) return;
  e.preventDefault();
  home.handleForm(form.dataset.form, form);
});

window.addEventListener('hashchange', () => {
  route = parseRoute();
  closeSheet();
  render();
  window.scrollTo(0, 0);
  document.getElementById('main')?.focus({ preventScroll: true });
});

store.subscribe((ev) => {
  if (ev.col === 'settings') applyTheme();
  scheduleRender();
});

// Le jour change à minuit : on recalcule (et la ligne du jour avance chaque minute).
setInterval(() => { if (!document.hidden && !document.querySelector('dialog[open]')) scheduleRender(); }, 60_000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { scheduleRender(); pullBank(); } });

// Récupère les dernières opérations synchronisées (lecture seule, sans appel à la banque).
function pullBank() {
  if (!bank.isConfigured()) return;
  const last = Date.parse(store.settings().bank.lastPull || 0);
  if (Date.now() - last < 5 * 60_000) return;
  bank.pull().catch((e) => { if (route === 'finance') finance.showPullError(e); });
}

window.addEventListener('offline', () => toast(t('offline')));

// ---------- Démarrage ----------
(async function start() {
  await store.init();
  route = parseRoute();
  applyTheme();
  finance.setRerender(scheduleRender);
  render();
  document.documentElement.classList.add('ready');
  pullBank();
  if (!store.settings().onboarded) onboarding();
  if ('serviceWorker' in navigator && location.protocol !== 'file:' && !window.__OREE_NO_SW__) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
})();
