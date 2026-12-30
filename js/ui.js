// Orée — feuilles (modales), formulaires, confirmations et messages.
import { t } from './i18n.js';
import { icon } from './icons.js';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Champ de formulaire ----------
function field(f, value) {
  const id = `f-${f.name}`;
  const v = value ?? f.value ?? '';
  const req = f.required ? 'required aria-required="true"' : '';
  let control;
  switch (f.type) {
    case 'textarea':
      control = `<textarea id="${id}" name="${f.name}" rows="${f.rows || 3}" ${req} placeholder="${esc(f.placeholder || '')}">${esc(v)}</textarea>`; break;
    case 'select':
      control = `<select id="${id}" name="${f.name}">${f.options.map((o) => `<option value="${esc(o.value)}" ${String(o.value) === String(v) ? 'selected' : ''}>${esc(o.label)}</option>`).join('')}</select>`; break;
    case 'segmented':
      control = `<div class="seg" role="radiogroup" aria-labelledby="${id}-l">${f.options.map((o) =>
        `<label class="seg-opt"><input type="radio" name="${f.name}" value="${esc(o.value)}" ${String(o.value) === String(v) ? 'checked' : ''}><span>${esc(o.label)}</span></label>`).join('')}</div>`; break;
    default:
      control = `<input id="${id}" name="${f.name}" type="${f.type || 'text'}" value="${esc(v)}" ${req}
        ${f.inputmode ? `inputmode="${f.inputmode}"` : ''} ${f.autocomplete ? `autocomplete="${f.autocomplete}"` : 'autocomplete="off"'}
        ${f.step ? `step="${f.step}"` : ''} ${f.min != null ? `min="${f.min}"` : ''} ${f.max != null ? `max="${f.max}"` : ''}
        placeholder="${esc(f.placeholder || '')}" ${f.maxlength ? `maxlength="${f.maxlength}"` : ''}>`;
  }
  const label = f.type === 'segmented'
    ? `<span class="field-label" id="${id}-l">${esc(f.label)}</span>`
    : `<label class="field-label" for="${id}">${esc(f.label)}</label>`;
  return `<div class="field ${f.half ? 'half' : ''}" data-field="${f.name}">${label}${control}${f.hint ? `<p class="field-hint">${esc(f.hint)}</p>` : ''}<p class="field-error" role="alert"></p></div>`;
}

function readForm(form) {
  const data = {};
  new FormData(form).forEach((v, k) => { data[k] = typeof v === 'string' ? v.trim() : v; });
  return data;
}

// ---------- Feuille ----------
let openDialog = null;

export function sheet({ title, fields = [], values = {}, submitLabel, onSubmit, onDelete, body = '', footerless = false, onOpen, wide = false }) {
  closeSheet();
  const dlg = document.createElement('dialog');
  dlg.className = `sheet ${wide ? 'sheet-wide' : ''}`;
  dlg.setAttribute('aria-labelledby', 'sheet-title');
  dlg.innerHTML = `
    <form class="sheet-inner" method="dialog" novalidate>
      <header class="sheet-head">
        <h2 id="sheet-title" tabindex="-1" autofocus>${esc(title)}</h2>
        <button type="button" class="icon-btn" data-close aria-label="${t('f.close')}">${icon('close')}</button>
      </header>
      <div class="sheet-body">
        ${body}
        ${fields.length ? `<div class="fields">${fields.map((f) => field(f, values[f.name])).join('')}</div>` : ''}
      </div>
      ${footerless ? '' : `<footer class="sheet-foot">
        ${onDelete ? `<button type="button" class="btn btn-quiet danger" data-delete>${icon('trash')}<span>${t('f.delete')}</span></button>` : '<span></span>'}
        <div class="sheet-actions">
          <button type="button" class="btn btn-quiet" data-close>${t('f.cancel')}</button>
          <button type="submit" class="btn btn-primary">${esc(submitLabel || t('f.save'))}</button>
        </div>
      </footer>`}
    </form>`;
  document.body.appendChild(dlg);
  const form = dlg.querySelector('form');

  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) closeSheet();          // clic sur le voile
    if (e.target.closest('[data-close]')) closeSheet();
  });
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); closeSheet(); });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!onSubmit) return closeSheet();
    form.querySelectorAll('.field').forEach((el) => { el.classList.remove('invalid'); el.querySelector('.field-error').textContent = ''; });
    const data = readForm(form);
    const missing = fields.filter((f) => f.required && !data[f.name]);
    const errors = {};
    missing.forEach((f) => (errors[f.name] = t('f.required')));
    Object.assign(errors, Object.keys(errors).length ? {} : (onSubmit(data, form) || {}));
    const keys = Object.keys(errors);
    if (!keys.length) return closeSheet();
    keys.forEach((k) => {
      const el = form.querySelector(`[data-field="${k}"]`);
      if (el) { el.classList.add('invalid'); el.querySelector('.field-error').textContent = errors[k]; }
    });
    form.querySelector(`[data-field="${keys[0]}"] input, [data-field="${keys[0]}"] textarea, [data-field="${keys[0]}"] select`)?.focus();
  });

  dlg.querySelector('[data-delete]')?.addEventListener('click', async () => {
    if (await confirmSheet(t('f.confirmDelete'), t('f.delete'))) { onDelete(); }
  });

  dlg.showModal();
  openDialog = dlg;
  // Pas de focus automatique sur téléphone : le clavier masquerait la feuille.
  if (matchMedia('(min-width: 760px)').matches) form.querySelector('input:not([type=radio]), textarea')?.focus();
  onOpen?.(dlg);
  return dlg;
}

export function closeSheet() {
  const dlg = openDialog;
  if (!dlg) return;
  openDialog = null;
  if (reduceMotion()) { dlg.close(); dlg.remove(); return; }
  dlg.classList.add('closing');
  setTimeout(() => { dlg.close(); dlg.remove(); }, 180);
}

// Rafraîchit le contenu d'une feuille ouverte (ex. étapes d'un objectif).
export const currentSheet = () => openDialog;

// ---------- Confirmation ----------
export function confirmSheet(message, confirmLabel, danger = true) {
  return new Promise((resolve) => {
    const dlg = document.createElement('dialog');
    dlg.className = 'sheet sheet-confirm';
    dlg.innerHTML = `<div class="sheet-inner">
      <p class="confirm-text">${esc(message)}</p>
      <div class="sheet-actions">
        <button type="button" class="btn btn-quiet" data-no>${t('f.cancel')}</button>
        <button type="button" class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-yes>${esc(confirmLabel)}</button>
      </div></div>`;
    document.body.appendChild(dlg);
    const done = (v) => { dlg.close(); dlg.remove(); resolve(v); };
    dlg.querySelector('[data-no]').onclick = () => done(false);
    dlg.querySelector('[data-yes]').onclick = () => done(true);
    dlg.addEventListener('cancel', (e) => { e.preventDefault(); done(false); });
    dlg.showModal();
    dlg.querySelector('[data-no]').focus();
  });
}

// ---------- Message bref ----------
let toastTimer;
export function toast(msg) {
  let el = document.getElementById('toast');
  if (!el) { el = document.createElement('div'); el.id = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

export const demoTag = (r) => (r?.demo ? `<span class="tag-demo">${t('demo')}</span>` : '');
