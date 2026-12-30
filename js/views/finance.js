// Orée — Finances : solde Revolut, mois, graphique des dépenses, catégories et budgets, opérations.
import * as store from '../store.js';
import * as calc from '../calc.js';
import * as bank from '../bank.js';
import * as F from '../forms.js';
import { t, fmtDate, fmtMoney, fmtAgo } from '../i18n.js';
import { esc, sheet, toast, closeSheet } from '../ui.js';
import { icon } from '../icons.js';
import { CATEGORY, catColor, cvar } from '../theme.js';
import * as C from '../charts.js';
import { openAdvisor } from '../advisor.js';

const now = new Date();
const view = { year: now.getFullYear(), month: now.getMonth(), q: '', cat: '', syncing: null, error: null };

const catPill = (c) => `<span class="pill" style="--pc:${catColor(c)}">${icon(CATEGORY[c]?.icon || 'menu')}</span>`;
const SEARCH_IC = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/></svg>';

const advBtn = () => `<button type="button" class="btn btn-primary" data-action="adv-open"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5h16v10H9l-5 4z"/></svg><span>${t('adv.btn')}</span></button>`;

// ---------- Solde Revolut ----------
function hero() {
  const b = store.settings().bank;
  const accounts = store.all('bankAccounts');
  if (!bank.isConfigured()) {
    return `<section class="hero-card">
      <span class="hero-label"><span class="pill sm" style="--pc:${cvar('green')}">${icon('wallet')}</span>${t('bank.title')}</span>
      <p class="wg-empty">${t('bank.notSet')}</p>
      <div class="hero-actions"><a class="btn btn-primary" href="#/settings">${t('bank.setup')}</a>${advBtn()}</div>
    </section>`;
  }
  const days = bank.consentDaysLeft();
  const total = accounts.reduce((s, a) => s + (a.balance || 0), 0);
  const status = view.syncing ? t(`bank.${view.syncing}`) : b.updatedAt ? t('bank.synced', { when: fmtAgo(b.updatedAt) }) : t('bank.never');
  const notices = [];
  if (view.error) notices.push(`<p class="notice red" role="alert">${icon('bell')}<span>${t(`bank.err.${view.error.code}`)}${view.error.detail && view.error.code === 'run_failed' ? ` <a class="link-btn" href="${esc(view.error.detail)}" target="_blank" rel="noopener">${t('bank.err.runLink')}</a>` : ''}</span></p>`);
  if (b.status === 'consent_expired' || (days != null && days <= 0)) notices.push(`<p class="notice red" role="alert">${icon('lock')}<span>${t('bank.expired')}</span></p>`);
  else if (days != null && days <= 14) notices.push(`<p class="notice">${icon('clock')}<span>${t('bank.expires', { n: days })}</span></p>`);
  if (b.errors?.length && b.status !== 'consent_expired') notices.push(`<p class="notice">${icon('bell')}<span>${t('bank.partial')}</span></p>`);
  const needConnect = !accounts.length || b.status === 'consent_expired' || b.status === 'not_connected' || (days != null && days <= 14);
  const money = fmtMoney(total);
  const cut = money.search(/[,.]\d{2}\D*$/);
  return `<section class="hero-card" aria-labelledby="hero-t">
    <div class="hero-top">
      <h2 id="hero-t" class="hero-label"><span class="pill sm" style="--pc:${cvar('green')}">${icon('wallet')}</span>${t('fin.revolutBalance')}</h2>
      <span class="sync-state ${view.syncing ? 'is-busy' : ''}" role="status">${status}</span>
    </div>
    ${accounts.length ? `<p class="hero-num">${cut > 0 ? `${esc(money.slice(0, cut))}<small>${esc(money.slice(cut))}</small>` : esc(money)}</p>` : ''}
    ${notices.join('')}
    <div class="hero-actions">
      ${advBtn()}
      ${accounts.length ? `<button type="button" class="btn btn-soft" data-action="bank-refresh" ${view.syncing ? 'disabled' : ''}>${icon('sync')}<span>${t('bank.refresh')}</span></button>` : ''}
      ${needConnect ? `<button type="button" class="btn ${accounts.length ? 'btn-quiet' : 'btn-primary'}" data-action="bank-connect" ${view.syncing ? 'disabled' : ''}>${icon('link')}<span>${t(accounts.length ? 'bank.reconnect' : 'bank.connect')}</span></button>` : ''}
    </div>
  </section>
  ${accounts.length ? `<div class="section-title"><h2>${t('fin.accounts')}</h2></div>
  <div class="group">${accounts.map((a, i) => `<div class="row"><span class="pill" style="--pc:${i === 0 ? cvar('green') : cvar('mint')}">${icon(i === 0 ? 'wallet' : 'star')}</span>
    <span class="row-main"><span class="row-title">${esc(a.name || a.product || t('fin.account'))}</span>${a.ibanEnd ? `<span class="row-sub">···${esc(a.ibanEnd)}</span>` : ''}</span>
    <span class="row-val strong">${a.balance != null ? fmtMoney(a.balance) : '—'}</span></div>`).join('')}</div>
  <p class="group-foot">${t('bank.limit')}</p>` : ''}`;
}

// ---------- Reste à dépenser et chiffres rapides ----------
function spendCard() {
  const l = calc.leftToSpend();
  const over = l.left != null && l.left < 0;
  const fig = (label, v) => `<div class="qfig"><span>${label}</span><b>${fmtMoney(v)}</b></div>`;
  return `<section class="hero-card spend-card" aria-labelledby="left-t">
    <h2 id="left-t" class="hero-label"><span class="pill sm" style="--pc:${cvar(over ? 'red' : 'teal')}">${icon('wallet')}</span>${t(l.left == null ? 'fin.spentMonth' : 'fin.left')}</h2>
    <p class="left-num" style="${over ? `color:${cvar('red')}` : ''}">${over ? '−' : ''}${fmtMoney(l.left == null ? l.month : Math.abs(l.left))}</p>
    <p class="wg-sub">${l.left == null ? `<button type="button" class="link-btn" data-action="fin-alloc">${t('fin.noBudgetCta')}</button>`
      : over ? t('fin.leftOver') : t('fin.perDayLeft', { v: fmtMoney(l.perDay) })}</p>
    <div class="qfigs">${fig(t('fin.today'), l.today)}${fig(t('fin.week'), l.week)}${fig(t('fin.thisMonth'), l.month)}</div>
  </section>`;
}

// ---------- Série sans achat et répartition ----------
function duo() {
  const st = calc.noSpendStreak();
  const a = calc.toAllocate();
  const streak = st ? `<section class="stat" style="--sc:${cvar('orange')}" aria-label="${t('fin.streak')}">
      <span class="wg-title">${icon('flame')}<span>${t('fin.streak')}</span></span>
      <span class="stat-num">${t(st.n === 1 ? 'fin.streakOne' : 'fin.streakN', { n: st.n })}</span>
      <ol class="streak-dots" aria-label="${t('fin.streakWeek')}">${st.week.map((d) => `<li class="${d.free ? 'free' : ''}" title="${fmtDate(calc.parseDay(d.day), { weekday: 'long', day: 'numeric' })} : ${t(d.free ? 'fin.dayFree' : 'fin.dayBought')}"><i></i><span>${fmtDate(calc.parseDay(d.day), { weekday: 'narrow' })}</span></li>`).join('')}</ol>
      <span class="stat-sub">${t(st.today ? 'fin.streakToday' : 'fin.streakBroken')}</span>
    </section>` : '';
  const done = a.income > 0 && a.left === 0;
  const alloc = `<section class="stat" style="--sc:${cvar('green')}" aria-label="${t('fin.alloc')}">
      <span class="wg-title">${icon('chart')}<span>${t('fin.alloc')}</span></span>
      <span class="stat-num" style="${a.left < 0 ? `color:${cvar('red')}` : ''}">${a.left < 0 ? '−' : ''}${fmtMoney(Math.abs(a.left))}</span>
      <span class="stat-sub">${!a.income ? t('fin.allocNoIncome') : done ? t('fin.allocDone') : a.left < 0 ? t('fin.allocOver') : t('fin.allocLeft', { v: fmtMoney(a.income) })}</span>
      <button type="button" class="btn btn-soft" data-action="fin-alloc">${t('fin.allocBtn')}</button>
    </section>`;
  return `<div class="stat-grid duo">${streak}${alloc}</div>`;
}

// ---------- Cagnottes ----------
function pots() {
  const list = store.all('pots');
  return `<div class="section-title"><h2>${t('fin.pots')}</h2><button type="button" class="text-btn" data-action="pot-edit">${t('home.add')}</button></div>
    <div class="group">${list.length ? list.map((p) => {
      const v = calc.potBalance(p);
      const ratio = p.target && v != null ? Math.min(1, v / p.target) : 0;
      const sub = [v == null ? t('fin.potMissing') : p.target ? t('fin.budgetOf', { v: fmtMoney(v), b: fmtMoney(p.target) }) : fmtMoney(v),
        p.accountId ? t('fin.potLinked') : '', p.monthly ? t('fin.potMonthly', { v: fmtMoney(p.monthly) }) : ''].filter(Boolean).join(', ');
      return `<button type="button" class="row" data-action="pot-edit" data-id="${p.id}">
        <span class="pill" style="--pc:${cvar('mint')}">${icon('star')}</span>
        <span class="row-main"><span class="row-title">${esc(p.name)}</span><span class="row-sub">${sub}</span></span>
        ${p.target ? `<span class="row-val strong">${Math.round(ratio * 100)} %</span><span class="budget-ring">${C.ring(ratio, { size: 30, stroke: 4.5, color: cvar('mint') })}</span>` : ''}
      </button>`;
    }).join('') : `<p class="empty">${t('fin.potsEmpty')}</p>`}</div>`;
}

// ---------- Mois ----------
function monthBar() {
  const d = new Date(view.year, view.month, 1);
  const isNow = view.year === now.getFullYear() && view.month === now.getMonth();
  return `<div class="month-bar">
    <h2>${fmtDate(d, { month: 'long', year: 'numeric' })}</h2>
    <div class="month-btns">
      <button type="button" class="round-btn" data-action="fin-month" data-delta="-1" aria-label="${t('fin.prev')}">${icon('left')}</button>
      <button type="button" class="round-btn" data-action="fin-month" data-delta="1" aria-label="${t('fin.next')}" ${isNow ? 'disabled style="opacity:.35"' : ''}>${icon('right')}</button>
    </div>
  </div>`;
}

function stats() {
  const m = calc.monthFinance(view.year, view.month);
  const p = view.month === 0 ? calc.monthFinance(view.year - 1, 11) : calc.monthFinance(view.year, view.month - 1);
  const elapsed = calc.monthElapsed(view.year, view.month);
  let vs = '';
  if (p.expense && elapsed >= 1) {
    const pct = Math.round(((m.expense - p.expense) / p.expense) * 100);
    vs = t('fin.vsPrevShort', { v: `${pct > 0 ? '+' : ''}${pct} %` });
  }
  const stat = (label, ic, color, value, sub = '', cls = '') => `<div class="stat ${cls}" style="--sc:${cvar(color)}">
    <span class="wg-title">${icon(ic)}<span>${label}</span></span><span class="stat-num">${value}</span>${sub ? `<span class="stat-sub">${sub}</span>` : ''}</div>`;
  return `<div class="stat-grid">
    ${stat(t('fin.expense'), 'upload', 'orange', fmtMoney(m.expense), vs)}
    ${stat(t('fin.income'), 'download', 'green', fmtMoney(m.income))}
    ${stat(t('fin.balance'), 'wallet', m.balance < 0 ? 'red' : 'blue', `<span style="color:${m.balance < 0 ? cvar('red') : 'inherit'}">${fmtMoney(m.balance)}</span>`, '', 'wide')}
  </div>`;
}

function dailyChart() {
  const days = new Date(view.year, view.month + 1, 0).getDate();
  const isNow = view.year === now.getFullYear() && view.month === now.getMonth();
  const lastDay = isNow ? now.getDate() : days;
  const tx = calc.monthTransactions(view.year, view.month).filter((x) => x.kind === 'expense' && calc.countsInBudget(x));
  const values = Array.from({ length: days }, (_, i) => {
    const d = `${view.year}-${String(view.month + 1).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`;
    return { v: tx.filter((x) => x.date === d).reduce((s, x) => s + x.amount, 0), hi: i < lastDay };
  });
  const total = values.reduce((s, x) => s + x.v, 0);
  if (!total) return '';
  const avg = Math.round(total / lastDay);
  return `<section class="chart-card" aria-label="${t('fin.daily')}">
    <div class="chart-head"><h3>${t('fin.daily')}</h3><b>${t('fin.avgDay', { v: fmtMoney(avg) })}</b></div>
    ${C.bars(values, { color: cvar('orange'), height: 110 })}
    <div class="axis"><span>1</span><span>${Math.ceil(days / 2)}</span><span>${days}</span></div>
  </section>`;
}

function budgetState(spent, budget, elapsed) {
  if (!budget) return { cls: '', ratio: 0 };
  const ratio = spent / budget;
  if (ratio >= 1) return { cls: 'over', ratio };
  if (ratio >= 0.8 || (elapsed > 0 && elapsed < 1 && ratio > elapsed + 0.1)) return { cls: 'near', ratio };
  return { cls: '', ratio };
}

function categories() {
  const rows = calc.expensesByCategory(view.year, view.month).filter((r) => r.category !== 'transfer');
  const budgets = store.settings().budgets || {};
  Object.keys(budgets).forEach((c) => { if (budgets[c] && !rows.some((r) => r.category === c)) rows.push({ category: c, amount: 0 }); });
  const elapsed = calc.monthElapsed(view.year, view.month);
  const total = rows.reduce((s, r) => s + r.amount, 0);
  const alerts = rows.map((r) => ({ ...r, ...budgetState(r.amount, budgets[r.category], elapsed) })).filter((r) => r.cls);
  return `<div class="section-title"><h2>${t('fin.byCategory')}</h2><button type="button" class="text-btn" data-action="fin-budget">${t('fin.budgets')}</button></div>
    ${alerts.length ? `<div class="alert-list">${alerts.map((a) => `<p class="notice ${a.cls === 'over' ? 'red' : ''}">${icon('bell')}<span>${a.cls === 'over'
      ? t('fin.alertOver', { c: t(`cat.${a.category}`) }) : t('fin.alertNear', { c: t(`cat.${a.category}`), p: Math.round(a.ratio * 100) })}</span></p>`).join('')}</div>` : ''}
    <div class="group">
      ${total ? `<div class="cat-wrap">
        <div class="donut-box">${C.donut(rows.filter((r) => r.amount).map((r) => ({ v: r.amount, color: catColor(r.category) })), { size: 150, stroke: 20, label: t('fin.byCategory') })}
          <div><b>${fmtMoney(total, { round: total >= 100000 })}</b><small>${t('fin.spent')}</small></div></div>
        <ul class="legend" role="list">${rows.filter((r) => r.amount).slice(0, 5).map((r) => `<li><i style="background:${catColor(r.category)}"></i><span>${t(`cat.${r.category}`)}</span><b>${Math.round((r.amount / total) * 100)} %</b></li>`).join('')}</ul>
      </div>` : ''}
      ${rows.length ? rows.map((r) => {
        const b = budgets[r.category] || 0;
        const st = budgetState(r.amount, b, elapsed);
        const sub = b ? (r.amount > b ? t('fin.budgetOver', { v: fmtMoney(r.amount - b) }) : t('fin.budgetLeft', { v: fmtMoney(b - r.amount) })) : `${total ? Math.round((r.amount / total) * 100) : 0} %`;
        const ringColor = st.cls === 'over' ? cvar('red') : st.cls === 'near' ? cvar('orange') : catColor(r.category);
        return `<button type="button" class="row ${view.cat === r.category ? 'is-sel' : ''}" data-action="fin-cat" data-cat="${r.category}" aria-pressed="${view.cat === r.category}">
          ${catPill(r.category)}
          <span class="row-main"><span class="row-title">${t(`cat.${r.category}`)}</span><span class="row-sub" style="${st.cls === 'over' ? `color:${cvar('red')}` : ''}">${sub}</span></span>
          <span class="row-val strong">${fmtMoney(r.amount)}</span>
          ${b ? `<span class="budget-ring" title="${t('fin.budgetOf', { v: fmtMoney(r.amount), b: fmtMoney(b) })}">${C.ring(st.ratio, { size: 30, stroke: 4.5, color: ringColor })}</span>` : ''}
        </button>`;
      }).join('') : `<p class="empty">${t('fin.noOps')}</p>`}
    </div>
    <p class="group-foot">${t('fin.excluded')}</p>`;
}

function operations() {
  const all = calc.monthTransactions(view.year, view.month)
    .sort((a, b) => b.date.localeCompare(a.date) || (b.createdAt || '').localeCompare(a.createdAt || ''));
  const q = view.q.trim().toLowerCase();
  const list = all.filter((x) => (!view.cat || x.category === view.cat) && (!q || `${x.label} ${x.info || ''} ${t(`cat.${x.category}`)}`.toLowerCase().includes(q)));
  const groups = [];
  list.forEach((x) => { const g = groups.at(-1); if (g && g.date === x.date) g.items.push(x); else groups.push({ date: x.date, items: [x] }); });
  const cats = [...new Set(all.map((x) => x.category))];
  return `<div class="section-title"><h2>${t('fin.operations')}</h2><button type="button" class="text-btn" data-action="fin-add">${t('home.add')}</button></div>
    <div class="filter-bar">
      <label class="search">${SEARCH_IC}<input type="search" id="fin-q" value="${esc(view.q)}" placeholder="${t('fin.search')}" aria-label="${t('fin.search')}" autocomplete="off" enterkeyhint="search"></label>
      <select id="fin-cat" aria-label="${t('f.category')}"><option value="">${t('fin.allCats')}</option>
        ${cats.map((c) => `<option value="${c}" ${view.cat === c ? 'selected' : ''}>${t(`cat.${c}`)}</option>`).join('')}</select>
    </div>
    ${!all.length ? `<div class="group"><p class="empty">${t('fin.noOps')}</p></div>` : !list.length ? `<div class="group"><p class="empty">${t('fin.noMatch')}</p></div>` : groups.map((g) => `
      <h3 class="day-label">${fmtDate(calc.parseDay(g.date), { weekday: 'long', day: 'numeric', month: 'long' })}</h3>
      <div class="group">${g.items.map((x) => `<button type="button" class="row ${x.category === 'transfer' ? 'is-muted' : ''}" data-action="fin-edit" data-id="${x.id}">
        ${catPill(x.category || (x.kind === 'income' ? 'otherIncome' : 'other'))}
        <span class="row-main"><span class="row-title">${esc(x.label || t(`cat.${x.category}`))}${x.demo ? `<span class="tag-demo">${t('demo')}</span>` : ''}</span>
          <span class="row-sub">${t(`cat.${x.category || 'other'}`)}${x.pending ? `, <span class="pending">${t('fin.pending')}</span>` : ''}${x.source !== 'revolut' ? `, ${t('fin.manual')}` : ''}</span></span>
        <span class="op-amount ${x.kind === 'income' ? 'pos' : ''}">${x.kind === 'income' ? '+' : '−'}${fmtMoney(x.amount)}</span>
      </button>`).join('')}</div>`).join('')}`;
}

export function render() {
  return `<section class="finance">
    <header class="large-head"><h1 class="large-title">${t('nav.finance')}</h1></header>
    ${hero()}
    ${spendCard()}
    ${duo()}
    ${pots()}
    ${monthBar()}
    ${stats()}
    ${dailyChart()}
    <div class="fin-cols"><div>${categories()}</div><div>${operations()}</div></div>
  </section>`;
}

let rerender = () => {};
export const setRerender = (fn) => { rerender = fn; };

export function mount(root) {
  const q = root.querySelector('#fin-q');
  q?.addEventListener('input', () => { view.q = q.value; rerender(); });
  root.querySelector('#fin-cat')?.addEventListener('change', (e) => { view.cat = e.target.value; rerender(); });
}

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
      const cat = category || d.category;
      const budgets = { ...(store.settings().budgets || {}) };
      if (!d.amount) delete budgets[cat];
      else {
        const v = calc.parseAmount(d.amount);
        if (v == null) return { amount: t('f.badAmount') };
        budgets[cat] = v;
      }
      store.setSettings({ budgets });
    },
  });
}

const isZero = (v) => /^0+([.,]0*)?$/.test(v.replace(/\s|€/g, ''));
const toInput = (c) => (c ? (c / 100).toString().replace('.', ',') : '');

// Répartir les revenus du mois entre budgets et cagnottes, jusqu'à 0 €.
function allocate() {
  const cats = F.EXPENSE_CATS.filter((c) => c !== 'transfer');
  const list = store.all('pots');
  const budgets = store.settings().budgets || {};
  const fields = [
    ...cats.map((c) => ({ name: `b_${c}`, label: t(`cat.${c}`), inputmode: 'decimal', placeholder: '0', half: true })),
    ...list.map((p) => ({ name: `p_${p.id}`, label: t('fin.potField', { n: p.name }), inputmode: 'decimal', placeholder: '0', half: true })),
  ];
  const values = Object.fromEntries([...cats.map((c) => [`b_${c}`, toInput(budgets[c])]), ...list.map((p) => [`p_${p.id}`, toInput(p.monthly)])]);
  const read = (form) => {
    let b = 0, sv = 0;
    fields.forEach((f) => { const v = calc.parseAmount(form.elements[f.name].value) || 0; if (f.name[0] === 'b') b += v; else sv += v; });
    return calc.toAllocate(new Date(), b, sv);
  };
  const summary = (a) => `<b class="${a.left < 0 ? 'neg' : a.left === 0 && a.income ? 'ok' : ''}">${a.left < 0 ? '−' : ''}${fmtMoney(Math.abs(a.left))}</b>
    <span>${!a.income ? t('fin.allocNoIncome') : a.left === 0 ? t('fin.allocDone') : a.left < 0 ? t('fin.allocOver') : t('fin.allocLeft', { v: fmtMoney(a.income) })}</span>`;
  sheet({
    title: t('fin.allocTitle'), fields, values, wide: true,
    body: `<p class="field-hint">${t('fin.allocHint')}</p><div class="alloc-sum" role="status" aria-live="polite">${summary(calc.toAllocate())}</div>`,
    onOpen: (dlg) => { const form = dlg.querySelector('form'); form.addEventListener('input', () => { dlg.querySelector('.alloc-sum').innerHTML = summary(read(form)); }); },
    onSubmit: (d) => {
      const errors = {}, nb = {}, monthly = {};
      fields.forEach((f) => {
        const raw = d[f.name] || '';
        const v = !raw || isZero(raw) ? 0 : calc.parseAmount(raw);
        if (v == null) { errors[f.name] = t('f.badAmount'); return; }
        if (f.name[0] === 'b') { if (v) nb[f.name.slice(2)] = v; } else monthly[f.name.slice(2)] = v;
      });
      if (Object.keys(errors).length) return errors;
      store.setSettings({ budgets: nb });
      list.forEach((p) => { if ((p.monthly || 0) !== monthly[p.id]) store.update('pots', p.id, { monthly: monthly[p.id] || null }); });
    },
  });
}

function editPot(id) {
  const p = id ? store.get('pots', id) : null;
  const accounts = store.all('bankAccounts').filter((a) => !a.currency || a.currency === 'EUR');
  sheet({
    title: p ? p.name : t('fin.potNew'),
    values: { name: p?.name || '', target: toInput(p?.target), monthly: toInput(p?.monthly), accountId: p?.accountId || '', amount: toInput(p?.amount) },
    fields: [
      { name: 'name', label: t('fin.potName'), required: true, maxlength: 40, placeholder: t('fin.potNamePh') },
      { name: 'target', label: t('fin.potTarget'), inputmode: 'decimal', placeholder: '0', half: true },
      { name: 'monthly', label: t('fin.potMonthlyField'), inputmode: 'decimal', placeholder: '0', half: true },
      { name: 'accountId', label: t('fin.potSource'), type: 'select', options: [{ value: '', label: t('fin.potManual') },
        ...accounts.map((a) => ({ value: a.id, label: `${a.name || a.product || t('fin.account')}${a.balance != null ? ` (${fmtMoney(a.balance)})` : ''}` }))] },
      { name: 'amount', label: t('fin.potAmount'), inputmode: 'decimal', placeholder: '0', hint: t('fin.potAmountHint') },
    ],
    onSubmit: (d) => {
      const errors = {}, out = { name: d.name, accountId: d.accountId || null };
      ['target', 'monthly', 'amount'].forEach((k) => {
        const v = !d[k] || isZero(d[k]) ? 0 : calc.parseAmount(d[k]);
        if (v == null) errors[k] = t('f.badAmount'); else out[k] = v || null;
      });
      if (Object.keys(errors).length) return errors;
      if (p) store.update('pots', p.id, out); else store.add('pots', out);
    },
    onDelete: p ? () => { store.remove('pots', p.id); closeSheet(); } : null,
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
      if (d > now) return true;
      view.year = d.getFullYear(); view.month = d.getMonth(); view.cat = ''; rerender(); return true;
    }
    case 'fin-cat': {
      const c = el.dataset.cat;
      view.cat = view.cat === c ? '' : c; rerender();
      if (view.cat) requestAnimationFrame(() => document.getElementById('fin-q')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' }));
      return true;
    }
    case 'fin-budget': setBudget(el.dataset.cat || null); return true;
    case 'fin-alloc': allocate(); return true;
    case 'pot-edit': editPot(el.dataset.id); return true;
    case 'adv-open': openAdvisor(); return true;
    case 'fin-add': F.editTransaction(); return true;
    case 'fin-edit': F.editTransaction(el.dataset.id); return true;
    case 'bank-refresh': runBank((s) => bank.refresh(s)); return true;
    case 'bank-connect': runBank((s) => bank.connect(s)); return true;
    default: return false;
  }
}

export function showPullError(e) { view.error = { code: e.code || 'github', detail: e.detail }; rerender(); }
