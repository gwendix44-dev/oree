// Orée — réglages.
import * as store from '../store.js';
import { t } from '../i18n.js';
import { esc, toast, confirmSheet } from '../ui.js';
import { icon } from '../icons.js';
import { loadDemo } from '../demo.js';
import * as bank from '../bank.js';
import { fmtAgo } from '../i18n.js';

export const VERSION = '0.4.0';
let installEvent = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvent = e; });

const seg = (name, value, options) => `<div class="seg" role="radiogroup">${options.map(([v, l]) =>
  `<label class="seg-opt"><input type="radio" name="${name}" value="${v}" ${v === value ? 'checked' : ''} data-setting="${name}"><span>${l}</span></label>`).join('')}</div>`;

const row = (label, control, hint = '') => `<div class="set-row"><div class="set-label"><span>${label}</span>${hint ? `<small>${hint}</small>` : ''}</div><div class="set-control">${control}</div></div>`;
const status = (ic, label, phase) => `<div class="set-row is-muted"><div class="set-label"><span>${icon(ic)}${label}</span></div><span class="set-status">${t('set.notConfigured', { n: phase })}</span></div>`;

function bankGroup() {
  const sec = store.secrets();
  const b = store.settings().bank;
  const state = !bank.isConfigured() ? t('bank.notSet')
    : b.updatedAt ? t('bank.synced', { when: fmtAgo(b.updatedAt) }) : t('bank.never');
  const pw = (id, label, hint, set, auto) => `<div class="set-row"><div class="set-label"><label for="${id}">${label}</label><small>${hint}</small></div>
    <div class="set-control"><input id="${id}" type="password" autocomplete="${auto}" spellcheck="false" autocapitalize="off" placeholder="${set ? t('set.saved') : ''}"></div></div>`;
  return `<div class="section-title" id="bank"><h2>${t('set.bank')}</h2></div><div class="group">
    ${row(t('set.bankStatus'), `<span class="set-status">${esc(state)}</span>`)}
    ${pw('set-gh', t('set.ghToken'), t('set.ghTokenHint'), !!sec.ghToken, 'off')}
    ${pw('set-pass', t('set.passphrase'), t('set.passphraseHint'), !!sec.passphrase, 'new-password')}
    <p class="field-error" id="bank-err" role="alert" style="padding:0 16px"></p>
    <div class="set-buttons">
      <button type="button" class="btn btn-primary" data-action="bank-save">${icon('lock')}<span>${t('set.saveBank')}</span></button>
      ${bank.isConfigured() ? `<button type="button" class="btn btn-soft" data-action="go" data-route="finance">${icon('finance')}<span>${t('nav.finance')}</span></button>
      <button type="button" class="btn btn-quiet danger" data-action="bank-forget">${t('set.forgetBank')}</button>` : ''}
    </div>
  </div>`;
}

export function render() {
  const s = store.settings();
  return `<section class="settings">
    <header class="large-head"><h1 class="large-title">${t('nav.settings')}</h1></header>

    <div class="section-title"><h2>${t('set.profile')}</h2></div><div class="group">
      ${row(`<label for="set-name">${t('set.name')}</label>`, `<input id="set-name" type="text" value="${esc(s.name)}" data-setting="name" maxlength="40" autocomplete="given-name">`, t('set.nameHint'))}
    </div>

    <div class="section-title"><h2>${t('set.appearance')}</h2></div><div class="group">
      ${row(t('set.theme'), seg('theme', s.theme, [['auto', t('set.theme.auto')], ['dark', t('set.theme.dark')], ['light', t('set.theme.light')]]))}
      ${row(t('set.lang'), seg('lang', s.lang, [['fr', 'Français'], ['en', 'English']]))}
    </div>

    <div class="section-title"><h2>${t('set.home')}</h2></div><div class="group">
      ${row(t('set.customizeHome'), `<button type="button" class="btn btn-soft" data-action="settings-customize">${icon('layout')}<span>${t('home.customize')}</span></button>`)}
      ${row(`<label for="set-water">${t('set.waterGoal')}</label>`, `<input id="set-water" type="number" inputmode="numeric" min="500" max="6000" step="250" value="${s.waterGoal}" data-setting="waterGoal">`)}
    </div>

    <div class="section-title"><h2>${t('set.data')}</h2></div><div class="group">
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

    ${bankGroup()}

    <div class="section-title"><h2>${t('set.security')}</h2></div><div class="group">
      ${status('lock', t('set.pin'), 6)}
    </div>

    <div class="section-title"><h2>${t('set.integrations')}</h2></div><div class="group">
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
    case 'bank-save': {
      const gh = document.getElementById('set-gh').value.trim();
      const pass = document.getElementById('set-pass').value;
      const err = document.getElementById('bank-err');
      const sec = store.secrets();
      if (gh && !/^(github_pat_|ghp_)/.test(gh)) { err.textContent = t('set.tokenFormat'); return true; }
      if (pass && pass.length < 12) { err.textContent = t('set.short'); return true; }
      if ((!gh && !sec.ghToken) || (!pass && !sec.passphrase)) { err.textContent = t('f.required'); return true; }
      store.setSecrets({ ...(gh ? { ghToken: gh } : {}), ...(pass ? { passphrase: pass } : {}) });
      toast(t('set.bankSaved'));
      bank.pull().catch((e) => toast(t(`bank.err.${e.code || 'github'}`)));
      return true;
    }
    case 'bank-forget':
      confirmSheet(t('set.forgetConfirm'), t('set.forgetBank')).then((ok) => { if (ok) store.setSecrets({ ghToken: null, passphrase: null }); });
      return true;
    default: return false;
  }
}
