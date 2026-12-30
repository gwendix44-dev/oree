// Orée — éditeurs de chaque type d'élément (création et modification).
import * as store from './store.js';
import * as calc from './calc.js';
import { t, fmtDate } from './i18n.js';
import { sheet, closeSheet, currentSheet, esc, toast } from './ui.js';
import { icon } from './icons.js';
import { learnCategory } from './bank.js';
import { fmtMoney } from './i18n.js';
import { openAdvisor } from './advisor.js';

const prioOptions = () => ['high', 'normal', 'low'].map((v) => ({ value: v, label: t(`f.prio.${v}`) }));
export const EXPENSE_CATS = ['food', 'subscriptions', 'transport', 'travel', 'leisure', 'shopping', 'health', 'other', 'transfer'];
export const INCOME_CATS = ['salary', 'missions', 'gift', 'otherIncome', 'transfer'];

export function editTask(id, preset = {}) {
  const rec = id ? store.get('tasks', id) : null;
  sheet({
    title: t('sheet.task'),
    values: rec || { due: calc.todayKey(), priority: 'normal', ...preset },
    fields: [
      { name: 'title', label: t('f.title'), required: true, maxlength: 140 },
      { name: 'due', label: t('f.due'), type: 'date', half: true },
      { name: 'priority', label: t('f.priority'), type: 'select', options: prioOptions(), half: true },
      { name: 'notes', label: t('f.notes'), type: 'textarea', rows: 2 },
    ],
    onSubmit: (d) => {
      const data = { title: d.title, due: d.due || null, priority: d.priority, notes: d.notes };
      rec ? store.update('tasks', rec.id, data) : store.add('tasks', data);
    },
    onDelete: rec ? () => { store.remove('tasks', rec.id); closeSheet(); } : null,
  });
}

export function editPriority(id) {
  const rec = id ? store.get('priorities', id) : null;
  sheet({
    title: t('sheet.priority'),
    values: rec || {},
    fields: [{ name: 'title', label: t('f.title'), required: true, maxlength: 120 }],
    onSubmit: (d) => {
      if (rec) return store.update('priorities', rec.id, { title: d.title });
      if (calc.prioritiesForDay().length >= 3) return { title: t('prio.max') };
      store.add('priorities', { title: d.title, day: calc.todayKey(), done: false, order: calc.prioritiesForDay().length });
    },
    onDelete: rec ? () => { store.remove('priorities', rec.id); closeSheet(); } : null,
  });
}

export function editEvent(id, preset = {}) {
  const rec = id ? store.get('events', id) : null;
  sheet({
    title: t('sheet.event'),
    values: rec || { date: calc.todayKey(), ...preset },
    fields: [
      { name: 'title', label: t('f.title'), required: true, maxlength: 120 },
      { name: 'date', label: t('f.date'), type: 'date', required: true },
      { name: 'start', label: t('f.start'), type: 'time', half: true },
      { name: 'end', label: t('f.end'), type: 'time', half: true },
      { name: 'place', label: t('f.place'), maxlength: 120 },
      { name: 'notes', label: t('f.notes'), type: 'textarea', rows: 2 },
    ],
    onSubmit: (d) => {
      if (d.start && d.end && d.end <= d.start) return { end: t('f.endBeforeStart') };
      if (d.end && !d.start) return { start: t('f.required') };
      const data = { title: d.title, date: d.date, start: d.start || null, end: d.end || null, place: d.place, notes: d.notes };
      rec ? store.update('events', rec.id, data) : store.add('events', data);
    },
    onDelete: rec ? () => { store.remove('events', rec.id); closeSheet(); } : null,
  });
}

export function editReminder(id) {
  const rec = id ? store.get('reminders', id) : null;
  const [date, time] = rec?.at ? rec.at.split('T') : [calc.todayKey(), ''];
  sheet({
    title: t('sheet.reminder'),
    values: { text: rec?.text, date, time },
    fields: [
      { name: 'text', label: t('f.text'), required: true, maxlength: 140 },
      { name: 'date', label: t('f.date'), type: 'date', required: true, half: true },
      { name: 'time', label: t('f.time'), type: 'time', half: true },
    ],
    body: `<p class="sheet-note">${icon('bell')}<span>${t('rem.phase')}</span></p>`,
    onSubmit: (d) => {
      const data = { text: d.text, at: `${d.date}T${d.time || '09:00'}` };
      rec ? store.update('reminders', rec.id, data) : store.add('reminders', { ...data, done: false });
    },
    onDelete: rec ? () => { store.remove('reminders', rec.id); closeSheet(); } : null,
  });
}

export function editTransaction(id) {
  const rec = id ? store.get('transactions', id) : null;
  if (rec?.source === 'revolut') return editBankTransaction(rec);
  const catOptions = (kind) => (kind === 'income' ? INCOME_CATS : EXPENSE_CATS).map((c) => ({ value: c, label: t(`cat.${c}`) }));
  const kind = rec?.kind || 'expense';
  sheet({
    title: t('sheet.transaction'),
    values: rec ? { ...rec, amount: (rec.amount / 100).toFixed(2).replace('.', ',') } : { kind, date: calc.todayKey(), category: 'food' },
    fields: [
      { name: 'kind', label: t('f.kind'), type: 'segmented', options: [{ value: 'expense', label: t('f.expense') }, { value: 'income', label: t('f.income') }] },
      { name: 'amount', label: t('f.amount'), required: true, inputmode: 'decimal', placeholder: '0,00', half: true },
      { name: 'date', label: t('f.date'), type: 'date', required: true, half: true },
      { name: 'label', label: t('f.label'), maxlength: 80 },
      { name: 'category', label: t('f.category'), type: 'select', options: catOptions(kind) },
    ],
    onOpen: (dlg) => {
      dlg.querySelectorAll('input[name="kind"]').forEach((r) => r.addEventListener('change', () => {
        const sel = dlg.querySelector('select[name="category"]');
        sel.innerHTML = catOptions(r.value).map((o) => `<option value="${o.value}">${esc(o.label)}</option>`).join('');
      }));
    },
    onSubmit: (d) => {
      const amount = calc.parseAmount(d.amount);
      if (amount == null) return { amount: t('f.badAmount') };
      const data = { kind: d.kind, amount, date: d.date, label: d.label, category: d.category };
      rec ? store.update('transactions', rec.id, data) : store.add('transactions', data);
    },
    onDelete: rec ? () => { store.remove('transactions', rec.id); closeSheet(); } : null,
  });
}

export function editHabit(id) {
  const rec = id ? store.get('habits', id) : null;
  sheet({
    title: t('sheet.habit'),
    values: rec || {},
    fields: [{ name: 'name', label: t('f.name'), required: true, maxlength: 60 }],
    onSubmit: (d) => { rec ? store.update('habits', rec.id, { name: d.name }) : store.add('habits', { name: d.name, archived: false }); },
    onDelete: rec ? () => {
      store.all('habitLogs').filter((l) => l.habitId === rec.id).forEach((l) => store.remove('habitLogs', l.id));
      store.remove('habits', rec.id); closeSheet();
    } : null,
  });
}

export function toggleHabit(habitId, day = calc.todayKey()) {
  const log = store.all('habitLogs').find((l) => l.habitId === habitId && l.day === day);
  if (log) store.remove('habitLogs', log.id);
  else store.add('habitLogs', { habitId, day, demo: !!store.get('habits', habitId)?.demo });
}

export function logHealth(type) {
  const last = calc.latestHealth(type);
  const isSleep = type === 'sleep';
  sheet({
    title: t(isSleep ? 'sheet.sleep' : 'sheet.weight'),
    values: { value: last ? String(last.value).replace('.', ',') : '', day: calc.todayKey() },
    fields: [
      { name: 'value', label: t(isSleep ? 'f.hours' : 'f.kg'), required: true, inputmode: 'decimal', half: true, placeholder: isSleep ? '7,5' : '70,0' },
      { name: 'day', label: t('f.date'), type: 'date', required: true, half: true },
    ],
    onSubmit: (d) => {
      const v = parseFloat(d.value.replace(',', '.'));
      const ok = isSleep ? v > 0 && v <= 24 : v >= 20 && v <= 400;
      if (!Number.isFinite(v) || !ok) return { value: t('f.badNumber') };
      store.add('health', { type, value: Math.round(v * 10) / 10, day: d.day });
    },
  });
}

export function addWater(delta) {
  const k = calc.todayKey();
  if (delta > 0) return store.add('health', { type: 'water', value: delta, day: k });
  // Retire le dernier verre du jour.
  const last = store.all('health').filter((h) => h.type === 'water' && h.day === k).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
  if (last) store.remove('health', last.id);
}

// ---------- Objectifs ----------
const goalFields = () => [
  { name: 'title', label: t('f.title'), required: true, maxlength: 120 },
  { name: 'description', label: t('f.description'), type: 'textarea', rows: 2 },
  { name: 'horizon', label: t('f.horizon'), type: 'segmented', options: ['short', 'medium', 'long'].map((v) => ({ value: v, label: t(`f.h.${v}`) })) },
  { name: 'domain', label: t('f.domain'), type: 'select', half: true, options: ['personal', 'pro', 'finance', 'health', 'learning'].map((v) => ({ value: v, label: t(`dom.${v}`) })) },
  { name: 'priority', label: t('f.priority'), type: 'select', half: true, options: prioOptions() },
  { name: 'deadline', label: t('f.due'), type: 'date' },
];

export function newGoal() {
  sheet({
    title: t('sheet.goal'),
    values: { horizon: 'short', domain: 'personal', priority: 'normal' },
    fields: [...goalFields(), { name: 'steps', label: t('f.stepsHint'), type: 'textarea', rows: 4 }],
    onSubmit: (d) => {
      const g = store.add('goals', { title: d.title, description: d.description, horizon: d.horizon, domain: d.domain, priority: d.priority, deadline: d.deadline || null, status: 'active' });
      d.steps.split('\n').map((s) => s.trim()).filter(Boolean).forEach((s, i) => store.add('steps', { goalId: g.id, title: s, done: false, order: i }));
    },
  });
}

function stepsHTML(goal) {
  const steps = calc.stepsFor(goal.id);
  const p = calc.goalProgress(goal);
  return `<div class="goal-detail">
    <div class="goal-detail-progress"><span class="big-num">${Math.round(p * 100)} %</span>
      <div class="bar gold"><i style="width:${p * 100}%"></i></div></div>
    <ul class="check-list" role="list">${steps.map((s) => `
      <li class="check-row ${s.done ? 'is-done' : ''}">
        <button type="button" class="tick" data-step="${s.id}" role="checkbox" aria-checked="${!!s.done}" aria-label="${esc(s.title)}">${icon('check')}</button>
        <span class="check-text">${esc(s.title)}</span>
        <button type="button" class="icon-btn sm" data-step-del="${s.id}" aria-label="${t('f.delete')} : ${esc(s.title)}">${icon('close')}</button>
      </li>`).join('')}</ul>
    <div class="inline-add"><input type="text" name="newStep" placeholder="${t('f.addStep')}" aria-label="${t('f.addStep')}" maxlength="120" autocomplete="off">
      <button type="button" class="icon-btn" data-step-add aria-label="${t('f.addStep')}">${icon('plus')}</button></div>
  </div>`;
}

export function editGoal(id) {
  const goal = store.get('goals', id);
  if (!goal) return;
  const dlg = sheet({
    title: goal.title,
    values: goal,
    wide: true,
    body: `<div data-steps>${stepsHTML(goal)}</div>
      <button type="button" class="btn btn-quiet full" data-goal-toggle>${icon('check')}<span>${goal.status === 'done' ? t('f.reopen') : t('f.markDone')}</span></button>`,
    fields: goalFields(),
    onSubmit: (d) => { store.update('goals', goal.id, { title: d.title, description: d.description, horizon: d.horizon, domain: d.domain, priority: d.priority, deadline: d.deadline || null }); },
    onDelete: () => { calc.stepsFor(goal.id).forEach((s) => store.remove('steps', s.id)); store.remove('goals', goal.id); closeSheet(); },
  });
  const box = dlg.querySelector('[data-steps]');
  const refresh = () => { const g = store.get('goals', goal.id); if (g && currentSheet() === dlg) box.innerHTML = stepsHTML(g); };
  const addStep = () => {
    const input = box.querySelector('input[name="newStep"]');
    const title = input.value.trim();
    if (!title) return input.focus();
    store.add('steps', { goalId: goal.id, title, done: false, order: calc.stepsFor(goal.id).length, demo: !!goal.demo });
    refresh(); box.querySelector('input[name="newStep"]').focus();
  };
  box.addEventListener('click', (e) => {
    const tick = e.target.closest('[data-step]');
    if (tick) { const s = store.get('steps', tick.dataset.step); store.update('steps', s.id, { done: !s.done }); refresh(); }
    const del = e.target.closest('[data-step-del]');
    if (del) { store.remove('steps', del.dataset.stepDel); refresh(); }
    if (e.target.closest('[data-step-add]')) addStep();
  });
  box.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.name === 'newStep') { e.preventDefault(); addStep(); } });
  dlg.querySelector('[data-goal-toggle]').addEventListener('click', () => {
    const g = store.get('goals', goal.id);
    store.update('goals', goal.id, { status: g.status === 'done' ? 'active' : 'done' });
    closeSheet();
    toast(g.status === 'done' ? t('f.reopen') : t('f.markDone'));
  });
}

// ---------- Ajout rapide ----------
export function quickAdd(navigate) {
  const items = [
    ['task', 'task', 'indigo', () => editTask()], ['priority', 'star', 'coral', () => editPriority()], ['event', 'planning', 'blue', () => editEvent()],
    ['reminder', 'bell', 'red', () => editReminder()], ['transaction', 'wallet', 'green', () => editTransaction()], ['habit', 'repeat', 'purple', () => editHabit()],
    ['goal', 'goals', 'orange', () => newGoal()], ['water', 'drop', 'cyan', () => { addWater(250); toast(`+ 250 ml`); }],
  ];
  const dlg = sheet({
    title: t('qa.title'),
    footerless: true,
    body: `<div class="qa-grid">${items.map(([k, ic, c]) => `<button type="button" class="qa-item" data-qa="${k}"><span class="pill" style="--pc:var(--c-${c})">${icon(ic)}</span><span>${t(`qa.${k}`)}</span></button>`).join('')}</div>`,
  });
  dlg.querySelector('.qa-grid').addEventListener('click', (e) => {
    const b = e.target.closest('[data-qa]');
    if (!b) return;
    const it = items.find(([k]) => k === b.dataset.qa);
    if (b.dataset.qa === 'water') { closeSheet(); it[3](); return; }
    // Ouvre l'éditeur à la place de la feuille d'ajout.
    it[3]();
  });
}

export const fmtDay = (k) => fmtDate(calc.parseDay(k), { weekday: 'short', day: 'numeric', month: 'short' });

// Opération venue de Revolut : seule la catégorie se change, et la correction est retenue.
function editBankTransaction(rec) {
  const cats = rec.kind === 'income' ? INCOME_CATS : EXPENSE_CATS;
  sheet({
    title: rec.label,
    body: `<div class="tx-head"><span class="big-num ${rec.kind === 'income' ? 'pos' : ''}">${rec.kind === 'income' ? '+' : '−'}${fmtMoney(rec.amount)}</span>
      <span class="w-sub">${esc(fmtDay(rec.date))}${rec.pending ? `, ${t('fin.pending')}` : ''}${rec.info ? `<br>${esc(rec.info)}` : ''}</span></div>
      <p class="sheet-note">${icon('lock')}<span>${t('fin.bankLocked')}</span></p>
      ${rec.kind === 'expense' ? `<button type="button" class="btn btn-soft full" data-adv style="margin-bottom:14px">${t('adv.ask')}</button>` : ''}`,
    onOpen: (dlg) => dlg.querySelector('[data-adv]')?.addEventListener('click', () => {
      closeSheet();
      openAdvisor(t('adv.txQ', { l: rec.label, a: fmtMoney(rec.amount), d: fmtDay(rec.date), c: t(`cat.${rec.category}`) }));
    }),
    values: { category: rec.category },
    fields: [{ name: 'category', label: t('f.category'), type: 'select', options: cats.map((c) => ({ value: c, label: t(`cat.${c}`) })) }],
    onSubmit: (d) => {
      if (d.category === rec.category) return;
      learnCategory(rec, d.category);
      toast(t('fin.learnNote', { l: rec.label }));
    },
  });
}
