// Orée — Finances : comptes Revolut, mois en cours, budgets par catégorie, opérations.
import * as store from '../store.js';
import * as calc from '../calc.js';
import * as bank from '../bank.js';
import * as F from '../forms.js';
import { t, fmtDate, fmtMoney, fmtAgo } from '../i18n.js';
import { esc, sheet, toast } from '../ui.js';
import { icon } from '../icons.js';

const now = new Date();
const view = { year: now.getFullYear(), month: now.getMonth(), q: '', cat: '', syncing: null, error: null };

const CAT_ICON = { food: 'drop', subscriptions: 'repeat', transport: 'travel', travel: 'travel', leisure: 'star', shopping: 'work', health: 'health', other: 'menu', transfer: 'sync' };

// ---------- Bandeau Revolut ----------
function bankCard() {
  const b = store.settings().bank;
  const accounts = store.all('bankAccounts');
  if (!bank.isConfigured()) {
    return `<section class="bank-card is-empty">
      <div class="bank-row"><span class="bank-name">${icon('finance')}${t('bank.title')}</span></div>
      <p class="empty">${t('bank.notSet')}</p>
      <button type="button" class="btn btn-primary" data-action="go" data-route="settings">${icon('settings')}<span>${t('bank.setup')}</span></button>
    </section>`;
  }
  const days = bank.consentDaysLeft();
  const total = accounts.reduce((s, a) => s + (a.balance || 0), 0);
  const status = view.syncing ? t(`bank.${view.syncing}`) : b.updatedAt ? t('bank.synced', { when: fmtAgo(b.updatedAt) }) : t('bank.never');
  const notices = [];
  if (view.error) notices.push(`<p class="bank-alert" role="alert">${t(`bank.err.${view.error.code}`)}${view.error.detail && view.error.code === 'run_failed' ? ` <a class="link-btn" href="${esc(view.error.detail)}" target="_blank" rel="noopener">${t('bank.err.runLink')}</a>` : ''}</p>`);
  if (b.status === 'consent_expired' || (days != null && days <= 0)) notices.push(`<p class="bank-alert" role="alert">${t('bank.expired')}</p>`);
  else if (days != null && days <= 14) notices.push(`<p class="bank-warn">${t('bank.expires', { n: days })}</p>`);
  if (b.errors?.length && b.status !== 'consent_expired') notices.push(`<p class="bank-warn">${t('bank.partial')}</p>`);
  const needConnect = !accounts.length || b.status === 'consent_expired' || (days != null && days <= 14) || b.status === 'not_connected';

  return `<section class="bank-card" aria-labelledby="bank-t">
    <div class="bank-row">
      <h2 id="bank-t" class="bank-name">${icon('finance')}${t('bank.title')}</h2>
      <span class="bank-status ${view.syncing ? 'is-busy' : ''}" role="status">${status}</span>
    </div>
    ${accounts.length ? `<p class="big-num">${fmtMoney(total)}</p>
    <ul class="accounts" role="list">${accounts.map((a) => `<li><span>${esc(a.name || a.product || t('fin.accounts'))}${a.ibanEnd ? `<small> ···${esc(a.ibanEnd)}</small>` : ''}</span>
      <b>${a.balance != null ? fmtMoney(a.balance) : '—'}</b></li>`).join('')}</ul>` : ''}
    ${notices.join('')}
    <div class="bank-actions">
      ${accounts.length ? `<button type="button" class="btn btn-soft" data-action="bank-refresh" ${view.syncing ? 'disabled' : ''}>${icon('sync')}<span>${t('bank.refresh')}</span></button>` : ''}
      ${needConnect ? `<button type="button" class="btn ${accounts.length ? 'btn-quiet' : 'btn-primary'}" data-action="bank-connect" ${view.syncing ? 'disabled' : ''}>${icon('link')}<span>${t(accounts.length ? 'bank.reconnect' : 'bank.connect')}</span></button>` : ''}
    </div>
    <p class="w-foot">${t('bank.limit')}</p>
  </section>`;
}

// ---------- Mois ----------
function monthNav() {
  const d = new Date(view.year, view.month, 1);
  const isNow = view.year === now.getFullYear() && view.month === now.getMonth();
  return `<div class="month-nav">
    <button type="button" class="icon-btn" data-action="fin-month" data-delta="-1" aria-label="${t('fin.prev')}">${icon('left')}</button>
    <h2 class="month-title">${fmtDate(d, { month: 'long', year: 'numeric' })}</h2>
    <button type="button" class="icon-btn" data-action="fin-month" data-delta="1" aria-label="${t('fin.next')}" ${isNow ? 'disabled' : ''}>${icon('right')}</button>
  </div>`;
}

function summary() {
  const m = calc.monthFinance(view.year, view.month);
  const p = view.month === 0 ? calc.monthFinance(view.year - 1, 11) : calc.monthFinance(view.year, view.month - 1);
  const elapsed = calc.monthElapsed(view.year, view.month);
  let delta = '';
  if (p.expense && elapsed >= 1) {
    const pct = Math.round(((m.expense - p.expense) / p.expense) * 100);
    delta = `<p class="w-sub">${t('fin.vsPrev', { v: `${pct > 0 ? '+' : ''}${pct} %` })}</p>`;
  }
  return `<section class="fin-summary">
    <div><p class="w-sub">${t('fin.balance')}</p><p class="big-num ${m.balance < 0 ? 'neg' : ''}">${fmtMoney(m.balance)}</p>${delta}</div>
    <dl class="fin-pair">
      <div><dt>${t('fin.income')}</dt><dd class="pos">${fmtMoney(m.income)}</dd></div>
      <div><dt>${t('fin.expense')}</dt><dd>${fmtMoney(m.expense)}</dd></div>
    </dl>
  </section>`;
}

function budgetState(spent, budget, elapsed) {
  if (!budget) return { cls: '', ratio: 0 };
  const ratio = spent / budget;
  if (ratio >= 1) return { cls: 'is-over', ratio };
  if (ratio >= 0.8 || (elapsed > 0 && elapsed < 1 && ratio > elapsed + 0.1)) return { cls: 'is-near', ratio };
  return { cls: '', ratio };
}

function categories() {
  const rows = calc.expensesByCategory(view.year, view.month).filter((r) => r.category !== 'transfer');
  const budgets = store.settings().budgets || {};
  // Les catégories avec budget mais sans dépense apparaissent aussi.
  Object.keys(budgets).forEach((c) => { if (budgets[c] && !rows.some((r) => r.category === c)) rows.push({ category: c, amount: 0 }); });
  const elapsed = calc.monthElapsed(view.year, view.month);
  const max = Math.max(1, ...rows.map((r) => Math.max(r.amount, budgets[r.category] || 0)));
  const alerts = rows.map((r) => ({ ...r, ...budgetState(r.amount, budgets[r.category], elapsed) })).filter((r) => r.cls);
  return `<section class="w fin-cats" aria-labelledby="cats-t">
    <header class="w-head"><h2 id="cats-t">${icon('finance')}<span>${t('fin.byCategory')}</span></h2></header>
    ${alerts.length ? `<ul class="fin-alerts" role="list">${alerts.map((a) => `<li class="${a.cls}">${a.cls === 'is-over'
      ? t('fin.alertOver', { c: t(`cat.${a.category}`) }) : t('fin.alertNear', { c: t(`cat.${a.category}`), p: Math.round(a.ratio * 100) })}</li>`).join('')}</ul>` : ''}
    ${rows.length ? `<ul class="cat-list" role="list">${rows.map((r) => {
      const b = budgets[r.category] || 0;
      const st = budgetState(r.amount, b, elapsed);
      const meta = b ? (r.amount > b ? t('fin.budgetOver', { v: fmtMoney(r.amount - b) }) : t('fin.budgetLeft', { v: fmtMoney(b - r.amount) })) : '';
      return `<li class="cat-item"><button type="button" class="cat-row ${st.cls} ${view.cat === r.category ? 'is-sel' : ''}" data-action="fin-cat" data-cat="${r.category}" aria-pressed="${view.cat === r.category}">
        <span class="cat-top"><span class="cat-name">${icon(CAT_ICON[r.category] || 'menu')}${t(`cat.${r.category}`)}</span>
          <b>${b ? t('fin.budgetOf', { v: fmtMoney(r.amount), b: fmtMoney(b, { round: true }) }) : fmtMoney(r.amount)}</b></span>
        <span class="cat-bar"><i style="width:${(r.amount / max) * 100}%"></i>${b ? `<em style="left:${(b / max) * 100}%"></em>` : ''}</span>
        ${meta ? `<span class="cat-meta">${meta}</span>` : ''}
      </button><button type="button" class="icon-btn sm ghost" data-action="fin-budget" data-cat="${r.category}" aria-label="${t('fin.budgetFor', { c: t(`cat.${r.category}`) })}">${icon('goals')}</button></li>`;
    }).join('')}</ul>` : `<p class="empty">${t('fin.noOps')}</p>`}
    <button type="button" class="link-btn" data-action="fin-budget">${icon('plus')}<span>${t('fin.setBudget')}</span></button>
    <p class="w-foot">${t('fin.excluded')}</p>
  </section>`;
}

function operations() {
  const all = calc.monthTransactions(view.year, view.month)
    .sort((a, b) => b.date.localeCompare(a.date) || (b.createdAt || '').localeCompare(a.createdAt || ''));
  const q = view.q.trim().toLowerCase();
  const list = all.filter((x) => (!view.cat || x.category === view.cat) && (!q || `${x.label} ${x.info || ''} ${t(`cat.${x.category}`)}`.toLowerCase().includes(q)));
  const groups = [];
  list.forEach((x) => { const g = groups.at(-1); if (g && g.date === x.date) g.items.push(x); else groups.push({ date: x.date, items: [x] }); });
  const cats = [...new Set(all.map((x) => x.category))];
  return `<section class="w fin-ops" aria-labelledby="ops-t">
    <header class="w-head"><h2 id="ops-t">${icon('task')}<span>${t('fin.operations')}</span></h2>
      <button type="button" class="icon-btn sm" data-action="fin-add" aria-label="${t('fin.add')}">${icon('plus')}</button></header>
    <div class="ops-filters">
      <input type="search" id="fin-q" value="${esc(view.q)}" placeholder="${t('fin.search')}" aria-label="${t('fin.search')}" autocomplete="off" enterkeyhint="search">
      <select id="fin-cat" aria-label="${t('f.category')}"><option value="">${t('fin.allCats')}</option>
        ${cats.map((c) => `<option value="${c}" ${view.cat === c ? 'selected' : ''}>${t(`cat.${c}`)}</option>`).join('')}</select>
    </div>
    ${!all.length ? `<p class="empty">${t('fin.noOps')}</p>` : !list.length ? `<p class="empty">${t('fin.noMatch')}</p>` : groups.map((g) => `
      <h3 class="ops-day">${fmtDate(calc.parseDay(g.date), { weekday: 'long', day: 'numeric', month: 'long' })}</h3>
      <ul class="ops" role="list">${g.items.map((x) => `<li><button type="button" class="op ${x.category === 'transfer' ? 'is-transfer' : ''}" data-action="fin-edit" data-id="${x.id}">
        <span class="op-ic" aria-hidden="true">${icon(CAT_ICON[x.category] || (x.kind === 'income' ? 'download' : 'menu'))}</span>
        <span class="op-main"><span class="op-label">${esc(x.label || t(`cat.${x.category}`))}${x.demo ? `<span class="tag-demo">${t('demo')}</span>` : ''}</span>
          <small>${t(`cat.${x.category || 'other'}`)}${x.pending ? `, <span class="pending">${t('fin.pending')}</span>` : ''}${x.source !== 'revolut' ? `, ${t('fin.manual')}` : ''}</small></span>
        <span class="op-amount ${x.kind === 'income' ? 'pos' : ''}">${x.kind === 'income' ? '+' : '−'}${fmtMoney(x.amount)}</span>
      </button></li>`).join('')}</ul>`).join('')}
  </section>`;
}

export function render() {
  return `<section class="finance">
    <h1 class="page-title">${t('nav.finance')}</h1>
    ${bankCard()}
    ${monthNav()}
    ${summary()}
    <div class="fin-grid">${categories()}${operations()}</div>
  </section>`;
}

export function mount(root) {
  const q = root.querySelector('#fin-q');
  q?.addEventListener('input', () => { view.q = q.value; rerender(); });
  root.querySelector('#fin-cat')?.addEventListener('change', (e) => { view.cat = e.target.value; rerender(); });
}

let rerender = () => {};
export const setRerender = (fn) => { rerender = fn; };

function setBudget(category) {
  const cur = category ? store.settings().budgets?.[category] : null;
  const fields = [{ name: 'amount', label: t('fin.setBudget'), inputmode: 'decimal', placeholder: '0', hint: t('fin.budgetHint') }];
  if (!category) fields.unshift({ name: 'category', label: t('f.category'), type: 'select',
    options: F.EXPENSE_CATS.filter((c) => c !== 'transfer').map((c) => ({ value: c, label: t(`cat.${c}`) })) });
  sheet({
    title: category ? t('fin.budgetFor', { c: t(`cat.${category}`) }) : t('fin.setBudget'),
    values: { amount: cur ? (cur / 100).toString().replace('.', ',') : '', category: 'food' },
    fields,
    onSubmit: (d) => {
      category = category || d.category;
      const budgets = { ...(store.settings().budgets || {}) };
      if (!d.amount) delete budgets[category];
      else {
        const v = calc.parseAmount(d.amount);
        if (v == null) return { amount: t('f.badAmount') };
        budgets[category] = v;
      }
      store.setSettings({ budgets });
    },
  });
}

async function runBank(fn) {
  view.error = null; view.syncing = 'queued'; rerender();
  try {
    await fn((step) => { view.syncing = step === 'completed' ? 'completed' : step === 'queued' ? 'queued' : 'in_progress'; rerender(); });
    view.syncing = null; rerender(); toast(t('bank.done'));
  } catch (e) {
    view.syncing = null; view.error = { code: e.code || 'github', detail: e.detail }; rerender();
  }
}

export function handleAction(action, el) {
  switch (action) {
    case 'fin-month': {
      const d = new Date(view.year, view.month + Number(el.dataset.delta), 1);
      view.year = d.getFullYear(); view.month = d.getMonth(); view.cat = ''; rerender(); return true;
    }
    case 'fin-cat': {
      const c = el.dataset.cat;
      view.cat = view.cat === c ? '' : c; rerender();
      if (view.cat) requestAnimationFrame(() => document.querySelector('.fin-ops')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }));
      return true;
    }
    case 'fin-budget': setBudget(el.dataset.cat || null); return true;
    case 'fin-add': F.editTransaction(); return true;
    case 'fin-edit': F.editTransaction(el.dataset.id); return true;
    case 'bank-refresh': runBank((s) => bank.refresh(s)); return true;
    case 'bank-connect': runBank((s) => bank.connect(s)); return true;
    default: return false;
  }
}

// Après un import, affiche une éventuelle erreur de lecture (phrase secrète, jeton…).
export function showPullError(e) { view.error = { code: e.code || 'github', detail: e.detail }; rerender(); }
