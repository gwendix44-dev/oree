// Orée — réglages.
import * as store from '../store.js';
import { t } from '../i18n.js';
import { esc, toast, confirmSheet } from '../ui.js';
import { icon } from '../icons.js';
import { loadDemo } from '../demo.js';

export const VERSION = '0.1.0';
let installEvent = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvent = e; });

const seg = (name, value, options) => `<div class="seg" role="radiogroup">${options.map(([v, l]) =>
  `<label class="seg-opt"><input type="radio" name="${name}" value="${v}" ${v === value ? 'checked' : ''} data-setting="${name}"><span>${l}</span></label>`).join('')}</div>`;

const row = (label, control, hint = '') => `<div class="set-row"><div class="set-label"><span>${label}</span>${hint ? `<small>${hint}</small>` : ''}</div><div class="set-control">${control}</div></div>`;
const status = (ic, label, phase) => `<div class="set-row is-muted"><div class="set-label"><span>${icon(ic)}${label}</span></div><span class="set-status">${t('set.notConfigured', { n: phase })}</span></div>`;

export function render() {
  const s = store.settings();
  return `<section class="settings">
    <h1 class="page-title">${t('nav.settings')}</h1>

    <div class="set-group"><h2>${t('set.profile')}</h2>
      ${row(`<label for="set-name">${t('set.name')}</label>`, `<input id="set-name" type="text" value="${esc(s.name)}" data-setting="name" maxlength="40" autocomplete="given-name">`, t('set.nameHint'))}
    </div>

    <div class="set-group"><h2>${t('set.appearance')}</h2>
      ${row(t('set.theme'), seg('theme', s.theme, [['auto', t('set.theme.auto')], ['dark', t('set.theme.dark')], ['light', t('set.theme.light')]]))}
      ${row(t('set.lang'), seg('lang', s.lang, [['fr', 'Français'], ['en', 'English']]))}
    </div>

    <div class="set-group"><h2>${t('set.home')}</h2>
      ${row(t('set.customizeHome'), `<button type="button" class="btn btn-soft" data-action="settings-customize">${icon('layout')}<span>${t('home.customize')}</span></button>`)}
      ${row(`<label for="set-water">${t('set.waterGoal')}</label>`, `<input id="set-water" type="number" inputmode="numeric" min="500" max="6000" step="250" value="${s.waterGoal}" data-setting="waterGoal">`)}
    </div>

    <div class="set-group"><h2>${t('set.data')}</h2>
      <p class="set-note">${icon('lock')}<span>${t('set.storageLocal')}</span></p>
      <div class="set-buttons">
        <button type="button" class="btn btn-soft" data-action="export">${icon('download')}<span>${t('set.export')}</span></button>
        <button type="button" class="btn btn-soft" data-action="import">${icon('upload')}<span>${t('set.import')}</span></button>
        <input type="file" accept="application/json,.json" id="import-file" hidden>
      </div>
      ${row(t('set.demo'), store.hasDemo()
        ? `<button type="button" class="btn btn-soft" data-action="demo-clear">${t('set.demoClear')}</button>`
        : `<button type="button" class="btn btn-soft" data-action="demo-load">${t('set.demoLoad')}</button>`, t('set.demoHint'))}
      ${row('', `<button type="button" class="btn btn-quiet danger" data-action="reset">${icon('trash')}<span>${t('set.reset')}</span></button>`)}
    </div>

    <div class="set-group"><h2>${t('set.security')}</h2>
      ${status('lock', t('set.pin'), 6)}
      ${status('sync', t('set.sync'), 6)}
    </div>

    <div class="set-group"><h2>${t('set.integrations')}</h2>
      ${status('planning', t('set.gcal'), 5)}
      ${status('link', t('set.gmail'), 5)}
    </div>

    <p class="set-version">Orée ${t('set.version', { v: VERSION })}
      ${installEvent ? `<button type="button" class="link-btn" data-action="install">${icon('download')}<span>${t('set.install')}</span></button>` : ''}</p>
  </section>`;
}

export function mount(root) {
  root.querySelectorAll('[data-setting]').forEach((el) => {
    const key = el.dataset.setting;
    const evt = el.type === 'radio' ? 'change' : el.type === 'number' ? 'change' : 'input';
    el.addEventListener(evt, () => {
      let v = el.value;
      if (key === 'waterGoal') {
        v = Math.round(Number(v) / 250) * 250;
        if (!(v >= 500 && v <= 6000)) { el.value = store.settings().waterGoal; return; }
      }
      store.setSettings({ [key]: key === 'name' ? v.trim() : v });
    });
  });
  root.querySelector('#import-file')?.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (!(await confirmSheet(t('set.importConfirm'), t('set.import')))) return;
    try { store.importAll(JSON.parse(await file.text())); toast(t('set.imported')); }
    catch { toast(t('set.importError')); }
  });
}

export function handleAction(action, el, ctx) {
  switch (action) {
    case 'settings-customize': ctx.customizeHome(); return true;
    case 'export': {
      const blob = new Blob([JSON.stringify(store.exportAll(), null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `oree-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      toast(t('set.exported')); return true;
    }
    case 'import': document.getElementById('import-file').click(); return true;
    case 'demo-load': loadDemo(); toast(t('set.demoLoaded')); return true;
    case 'demo-clear': store.clearDemo(); toast(t('set.demoCleared')); return true;
    case 'reset': confirmSheet(t('set.resetConfirm'), t('set.reset')).then((ok) => { if (ok) { store.resetAll(); toast(t('set.resetDone')); } }); return true;
    case 'install': installEvent?.prompt(); installEvent = null; return true;
    default: return false;
  }
}
