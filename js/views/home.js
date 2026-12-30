// Orée — Aujourd'hui : grille de widgets façon écran d'accueil iOS.
import * as store from '../store.js';
import * as calc from '../calc.js';
import * as F from '../forms.js';
import { t, fmtDate, fmtMoney, fmtTime, fmtHours, fmtNumber, fmtLitres, fmtAgo } from '../i18n.js';
import { esc, demoTag, toast, sheet, closeSheet } from '../ui.js';
import { icon } from '../icons.js';
import { cvar } from '../theme.js';
import * as C from '../charts.js';

const view = { editing: false };
export const isEditing = () => view.editing;
export const startCustomizing = () => { view.editing = true; };

// Catalogue : couleur, icône, tailles possibles (s = petit, m = moyen, l = grand), section liée.
export const WIDGETS = {
  activity: { color: 'coral', icon: 'sun', sizes: ['l', 'm'], route: null },
  priorities: { color: 'coral', icon: 'star', sizes: ['m', 'l'], route: null },
  water: { color: 'cyan', icon: 'drop', sizes: ['s'], route: 'health' },
  sleep: { color: 'teal', icon: 'moon', sizes: ['s', 'm'], route: 'health' },
  agenda: { color: 'blue', icon: 'planning', sizes: ['m', 'l'], route: 'planning' },
  tasks: { color: 'indigo', icon: 'task', sizes: ['m', 'l'], route: 'work' },
  finance: { color: 'green', icon: 'wallet', sizes: ['m', 'l'], route: 'finance' },
  habits: { color: 'purple', icon: 'repeat', sizes: ['m', 'l'], route: 'personal' },
  weight: { color: 'pink', icon: 'scale', sizes: ['s', 'm'], route: 'health' },
  reminders: { color: 'red', icon: 'bell', sizes: ['s', 'm'], route: 'planning' },
  goals: { color: 'orange', icon: 'goals', sizes: ['m', 'l'], route: 'goals' },
  week: { color: 'blue', icon: 'planning', sizes: ['m'], route: 'planning' },
};

// ---------- En-tête ----------
function greeting() {
  const h = new Date().getHours();
  const key = h < 5 ? 'night' : h < 12 ? 'morning' : h < 18 ? 'afternoon' : h < 23 ? 'evening' : 'night';
  const name = store.settings().name;
  return `${t(`greet.${key}`)}${name ? `, ${esc(name)}` : ''}`;
}

function header() {
  return `<header class="large-head"><div>
    <p class="eyebrow">${fmtDate(new Date(), { weekday: 'long', day: 'numeric', month: 'long' })}</p>
    <h1 class="large-title">${greeting()}</h1>
  </div></header>`;
}

// ---------- Widgets ----------
const k = () => calc.todayKey();

function relDay(d) {
  const today = k();
  if (d === today) return t('agenda.today');
  if (d === calc.addDays(today, 1)) return t('agenda.tomorrow');
  return F.fmtDay(d);
}

function tick(action, id, checked, label) {
  return `<button type="button" class="tick" data-action="${action}" data-id="${id}" role="checkbox" aria-checked="${!!checked}" aria-label="${esc(label)}">${icon('check')}</button>`;
}

function wActivity(size) {
  const day = k();
  const pr = calc.prioritiesForDay(day); const tasks = calc.tasksForDay(day); const habits = calc.activeHabits();
  const parts = [
    { key: 'prio', label: t('w.priorities'), short: t('act.prio'), color: cvar('coral'), done: pr.filter((p) => p.done).length, total: pr.length },
    { key: 'tasks', label: t('w.tasks'), short: t('act.tasks'), color: cvar('indigo'), done: tasks.filter((x) => x.doneAt).length, total: tasks.length },
    { key: 'habits', label: t('w.habits'), short: t('act.habits'), color: cvar('purple'), done: habits.filter((h) => calc.habitDone(h.id, day)).length, total: habits.length },
  ];
  const p = calc.dailyProgress(day);
  const label = p.total ? t('home.progress', p) : t('home.progressEmpty');
  return `<div class="act">
    ${C.rings(parts.map((x) => ({ value: x.total ? x.done / x.total : 0, color: x.color })), { size: 160, stroke: size === 'l' ? 19 : 17, gap: 3, label })}
    <dl class="act-legend">${parts.map((x) => `<div style="--lc:${x.color}"><dt>${size === 'l' ? x.label : x.short}</dt><dd>${x.done}<small>/${x.total}</small></dd></div>`).join('')}</dl>
  </div>`;
}

function wPriorities(size) {
  const list = calc.prioritiesForDay();
  if (!list.length) return `<p class="wg-empty">${t('prio.empty')}</p>`;
  return `<ul class="wl" role="list">${list.map((p, i) => `<li class="wl-row ${p.done ? 'is-done' : ''}">
    <span class="wl-num">${i + 1}</span>
    <button type="button" class="wl-text" data-action="prio-edit" data-id="${p.id}">${esc(p.title)}${demoTag(p)}</button>
    ${tick('prio-toggle', p.id, p.done, p.title)}</li>`).join('')}</ul>
    ${size === 'l' && list.length < 3 ? inlineAdd('prio-add', t('prio.add')) : ''}`;
}

function inlineAdd(form, placeholder) {
  return `<form class="inline-add" data-form="${form}"><input type="text" name="title" placeholder="${esc(placeholder)}" aria-label="${esc(placeholder)}" maxlength="140" autocomplete="off" enterkeyhint="done"></form>`;
}

function wWater() {
  const goal = store.settings().waterGoal || 2000;
  const water = calc.waterForDay();
  return `<div class="water-s">
    <div class="water-ring">${C.ring(water / goal, { size: 92, stroke: 10, color: cvar('cyan'), label: t('health.waterOf', { v: fmtLitres(water), g: fmtLitres(goal) }) })}
      <div><b>${new Intl.NumberFormat(document.documentElement.lang || 'fr', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(water / 1000)}</b><small>${t('w.waterOf', { g: fmtNumber(goal / 1000, 1) })}</small></div></div>
    <div class="chip-row">
      ${water ? `<button type="button" class="chip-btn" data-action="water-remove" aria-label="${t('health.removeWater')}">−</button>` : ''}
      <button type="button" class="chip-btn" data-action="water-add" aria-label="${t('health.addWater')}">${icon('plus')}250 ml</button>
    </div>
  </div>`;
}

function lastDays(type, n) {
  const all = store.all('health').filter((h) => h.type === type);
  return Array.from({ length: n }, (_, i) => {
    const d = calc.addDays(k(), i - n + 1);
    const e = all.filter((h) => h.day === d).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
    return { d, v: e ? e.value : 0 };
  });
}

function wSleep(size) {
  const last = calc.latestHealth('sleep');
  const week = lastDays('sleep', 7);
  if (!last) return `<p class="wg-empty">${t('health.none')}</p><button type="button" class="chip-btn" style="margin-top:auto;align-self:flex-start" data-action="health-log" data-type="sleep">${t('health.log')}</button>`;
  return `<p class="wg-big">${fmtHours(last.value)}</p>
    <p class="wg-sub">${last.day === k() ? t('w.lastNight') : F.fmtDay(last.day)}${demoTag(last)}</p>
    <div style="margin-top:auto">${C.bars(week.map((x, i) => ({ v: x.v, hi: i === 6, label: fmtDate(calc.parseDay(x.d), { weekday: 'narrow' }) })), { color: cvar('teal'), height: size === 'm' ? 54 : 40, showLabels: size === 'm', max: 10 })}</div>`;
}

function wWeight(size) {
  const all = store.all('health').filter((h) => h.type === 'weight').sort((a, b) => a.day.localeCompare(b.day));
  const last = all.at(-1);
  if (!last) return `<p class="wg-empty">${t('health.none')}</p><button type="button" class="chip-btn" style="margin-top:auto;align-self:flex-start" data-action="health-log" data-type="weight">${t('health.log')}</button>`;
  const prev = all.at(-2);
  const diff = prev ? last.value - prev.value : null;
  return `<p class="wg-big">${fmtNumber(last.value)}<small> kg</small></p>
    <p class="wg-sub">${diff != null ? `${diff > 0 ? '+' : ''}${fmtNumber(diff)} kg, ` : ''}${F.fmtDay(last.day)}${demoTag(last)}</p>
    <div style="margin-top:auto">${all.length > 1 ? C.spark(all.slice(-12).map((x) => x.value), { color: cvar('pink'), height: size === 'm' ? 60 : 40 }) : `<button type="button" class="chip-btn" data-action="health-log" data-type="weight">${t('health.log')}</button>`}</div>`;
}

function wAgenda(size) {
  const list = calc.upcomingEvents(size === 'l' ? 5 : 2);
  if (!list.length) return `<p class="wg-empty">${t('agenda.empty')}</p>`;
  return `<ul class="wl" role="list" style="gap:4px">${list.map((e) => `<li><button type="button" class="ev" data-action="event-edit" data-id="${e.id}">
    <span class="ev-main"><span class="ev-title">${esc(e.title)}${demoTag(e)}</span>
      <span class="ev-meta"><span class="ev-day">${relDay(e.date)}</span> ${e.start ? `${fmtTime(e.start)}${e.end ? `–${fmtTime(e.end)}` : ''}` : t('agenda.allDay')}${e.place ? `, ${esc(e.place)}` : ''}</span></span></button></li>`).join('')}</ul>`;
}

function wTasks(size) {
  const day = k();
  const st = calc.taskStats(day);
  const relevant = store.all('tasks').filter((x) => !x.doneAt || calc.dayKey(new Date(x.doneAt)) === day);
  const sorted = calc.sortTasks(relevant, day);
  const n = size === 'l' ? 6 : 2;
  const rows = sorted.slice(0, n).map((x) => {
    const late = !x.doneAt && x.due && x.due < day;
    const meta = late ? `<small class="late">${t('tasks.late')}</small>` : x.due && x.due !== day ? `<small>${F.fmtDay(x.due)}</small>` : '';
    return `<li class="wl-row ${x.doneAt ? 'is-done' : ''}">${tick('task-toggle', x.id, x.doneAt, x.title)}
      <button type="button" class="wl-text" data-action="task-edit" data-id="${x.id}">${esc(x.title)}${demoTag(x)}${meta}</button></li>`;
  }).join('');
  return `<p class="wg-sub" style="margin-bottom:2px">${t('tasks.stats', st)}${st.overdue ? `, <span class="late">${t('tasks.overdue', { n: st.overdue })}</span>` : ''}</p>
    ${sorted.length ? `<ul class="wl" role="list">${rows}</ul>` : `<p class="wg-empty">${t('tasks.empty')}</p>`}
    ${size === 'l' ? inlineAdd('task-add', t('tasks.add')) : ''}`;
}

function wFinance(size) {
  const now = new Date();
  const m = calc.currentMonthFinance();
  const days = now.getDate();
  const prefix = k().slice(0, 7);
  const tx = store.all('transactions').filter((x) => x.date?.startsWith(prefix) && calc.countsInBudget(x) && x.kind === 'expense');
  const perDay = Array.from({ length: Math.min(days, 14) }, (_, i) => {
    const d = calc.addDays(k(), i - Math.min(days, 14) + 1);
    return { v: tx.filter((x) => x.date === d).reduce((s, x) => s + x.amount, 0), hi: d === k() };
  });
  const b = store.settings().bank;
  const top = calc.expensesByCategory(now.getFullYear(), now.getMonth()).filter((r) => r.category !== 'transfer').slice(0, 3);
  return `<div class="fin-m">
      <div><p class="wg-sub">${t('w.spentIn', { m: fmtDate(now, { month: 'long' }) })}</p>
        <p class="wg-big">${fmtMoney(m.expense, { round: m.expense >= 100000 })}</p>
        <p class="wg-sub">${t('fin.balance')} ${fmtMoney(m.balance, { round: true })}</p></div>
      ${C.bars(perDay, { color: cvar('green'), height: 62 })}
    </div>
    ${size === 'l' ? `<ul class="wl" role="list" style="margin-top:10px">${top.map((r) => `<li class="wl-row"><span class="wl-text">${t(`cat.${r.category}`)}</span><b class="num">${fmtMoney(r.amount)}</b></li>`).join('')}</ul>` : ''}
    <p class="wg-foot">${b.updatedAt ? `${icon('sync')} ${t('bank.synced', { when: fmtAgo(b.updatedAt) })}` : ''}</p>`;
}

function wHabits(size) {
  const habits = calc.activeHabits();
  if (!habits.length) return `<p class="wg-empty">${t('habits.empty')}</p>`;
  const list = habits.slice(0, size === 'l' ? 12 : 4);
  return `<div class="hb-grid">${list.map((h) => {
    const done = calc.habitDone(h.id); const streak = calc.habitStreak(h.id);
    return `<button type="button" class="hb ${done ? 'is-done' : ''}" data-action="habit-toggle" data-id="${h.id}" role="checkbox" aria-checked="${done}" aria-label="${esc(h.name)}, ${t('habits.streakLabel', { n: streak })}">
      <span class="hb-ring">${C.ring(done ? 1 : 0, { size: 50, stroke: 5, color: 'var(--wc)' })}${done ? icon('check') : `<b>${streak ? t('habits.streak', { n: streak }) : ''}</b>`}</span>
      <span class="hb-name">${esc(h.name)}</span></button>`;
  }).join('')}</div>`;
}

function wGoals(size) {
  const goals = calc.activeGoals().slice(0, size === 'l' ? 4 : 2);
  if (!goals.length) return `<p class="wg-empty">${t('goals.empty')}</p>`;
  return `<ul class="wl" role="list">${goals.map((g) => {
    const p = calc.goalProgress(g); const late = calc.goalStatus(g) === 'late';
    return `<li class="wl-row"><button type="button" class="wl-text" data-action="goal-open" data-id="${g.id}" style="display:flex;align-items:center;gap:10px;white-space:normal">
      <span style="position:relative;width:34px;height:34px;flex:none">${C.ring(p, { size: 34, stroke: 4.5, color: 'var(--wc)' })}</span>
      <span style="min-width:0;flex:1"><span style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(g.title)}${demoTag(g)}</span>
      <small class="${late ? 'late' : ''}">${Math.round(p * 100)} %${g.deadline ? `, ${late ? t('goals.late') : t('goals.due', { d: F.fmtDay(g.deadline) })}` : ''}</small></span></button></li>`;
  }).join('')}</ul>`;
}

function wReminders(size) {
  const list = calc.upcomingReminders(size === 'm' ? 2 : 1);
  if (!list.length) return `<p class="wg-empty">${t('rem.empty')}</p>`;
  if (size === 's') {
    const r = list[0]; const [d, tm] = r.at.split('T');
    return `<p class="wg-big">${calc.upcomingReminders(99).length}</p><p class="wg-sub" style="margin-top:auto">${esc(r.text)}</p><p class="wg-foot">${relDay(d)}, ${fmtTime(tm)}</p>`;
  }
  return `<ul class="wl" role="list">${list.map((r) => { const [d, tm] = r.at.split('T');
    return `<li class="wl-row">${tick('rem-toggle', r.id, false, r.text)}<button type="button" class="wl-text" data-action="rem-edit" data-id="${r.id}">${esc(r.text)}${demoTag(r)}<small>${relDay(d)}, ${fmtTime(tm)}</small></button></li>`; }).join('')}</ul>`;
}

function wWeek() {
  const today = k();
  const start = calc.weekStart(today);
  const days = Array.from({ length: 7 }, (_, i) => calc.addDays(start, i));
  const tasks = store.all('tasks');
  return `<div class="wk">${days.map((d) => {
    const ne = calc.eventsForDay(d).length; const nt = tasks.filter((x) => x.due === d && !x.doneAt).length; const date = calc.parseDay(d);
    return `<button type="button" class="wk-d ${d === today ? 'is-today' : ''}" data-action="day-open" data-day="${d}" aria-label="${fmtDate(date, { weekday: 'long', day: 'numeric', month: 'long' })}, ${t('week.events', { n: ne })}, ${t('week.tasks', { n: nt })}">
      <small>${fmtDate(date, { weekday: 'short' }).replace('.', '')}</small><b>${date.getDate()}</b>
      <span class="wk-dots">${'<i></i>'.repeat(Math.min(ne, 3))}${'<i class="tk"></i>'.repeat(Math.min(nt, 3 - Math.min(ne, 3)))}</span></button>`;
  }).join('')}</div>`;
}

const RENDER = { activity: wActivity, priorities: wPriorities, water: wWater, sleep: wSleep, agenda: wAgenda, tasks: wTasks, finance: wFinance, habits: wHabits, weight: wWeight, reminders: wReminders, goals: wGoals, week: wWeek };
const HEAD_ACTION = { priorities: 'prio-new', agenda: 'event-add', tasks: 'task-new', habits: 'habit-add', goals: 'goal-add', reminders: 'rem-add', finance: 'fin-add', sleep: 'health-log', weight: 'health-log' };

function widget(w) {
  const def = WIDGETS[w.id];
  const size = def.sizes.includes(w.size) ? w.size : def.sizes[0];
  const act = HEAD_ACTION[w.id];
  const title = def.route && !view.editing
    ? `<a href="#/${def.route}" class="wg-title">${icon(def.icon)}<span>${t(`w.${w.id}`)}</span></a>`
    : `<span class="wg-title">${icon(def.icon)}<span>${t(`w.${w.id}`)}</span></span>`;
  return `<article class="wg ${size}" data-widget="${w.id}" style="--wc:${cvar(def.color)}" aria-label="${t(`w.${w.id}`)}">
    <header class="wg-head">${title}
      ${act && !view.editing ? `<button type="button" class="wg-act" data-action="${act}" ${w.id === 'sleep' || w.id === 'weight' ? `data-type="${w.id}"` : ''} aria-label="${t('home.add')} : ${t(`w.${w.id}`)}">${icon('plus')}</button>` : ''}
    </header>
    <div class="wg-body">${RENDER[w.id](size)}</div>
    ${view.editing ? `<div class="wg-edit" data-grip>
      <button type="button" class="wg-remove" data-action="w-hide" data-id="${w.id}" aria-label="${t('home.hide')} : ${t(`w.${w.id}`)}">${icon('close')}</button>
      ${def.sizes.length > 1 ? `<span class="size-seg" role="group" aria-label="${t('home.size')}">${def.sizes.map((s) => `<button type="button" data-action="w-size" data-id="${w.id}" data-size="${s}" aria-pressed="${s === size}">${t(`size.${s}`)}</button>`).join('')}</span>` : ''}
    </div>` : ''}
  </article>`;
}

export function render() {
  const ws = store.settings().widgets.filter((w) => WIDGETS[w.id]);
  const visible = ws.filter((w) => w.visible);
  const hidden = ws.filter((w) => !w.visible);
  return `${header()}
    <div class="grid-wrap"><div class="widgets ${view.editing ? 'is-editing' : ''}">${visible.map(widget).join('')}</div></div>
    ${view.editing ? `<div style="display:flex;gap:10px;justify-content:center;margin-top:20px;flex-wrap:wrap">
      ${hidden.length ? `<button type="button" class="btn btn-soft" data-action="w-gallery">${icon('plus')}<span>${t('home.addWidget')}</span></button>` : ''}
      <button type="button" class="btn btn-primary" data-action="customize-done">${t('home.done')}</button></div>
      <p class="group-foot" style="text-align:center">${t('home.customizeHint')}</p>` : ''}`;
}

// ---------- Actions ----------
function setWidgets(fn) {
  const ws = store.settings().widgets.map((w) => ({ ...w }));
  store.setSettings({ widgets: fn(ws) || ws });
}

function openDay(day) {
  const evs = calc.eventsForDay(day); const tks = store.all('tasks').filter((x) => x.due === day);
  const dlg = sheet({
    title: fmtDate(calc.parseDay(day), { weekday: 'long', day: 'numeric', month: 'long' }),
    footerless: true,
    body: `${!evs.length && !tks.length ? `<p class="empty" style="padding:4px 0 12px">${t('week.nothing')}</p>` : ''}
      ${evs.length ? `<div class="group" style="margin-bottom:12px">${evs.map((e) => `<button type="button" class="row no-icon" data-day-ev="${e.id}"><span class="row-main"><span class="row-title">${esc(e.title)}</span><span class="row-sub">${e.start ? fmtTime(e.start) : t('agenda.allDay')}${e.place ? `, ${esc(e.place)}` : ''}</span></span></button>`).join('')}</div>` : ''}
      ${tks.length ? `<div class="group" style="margin-bottom:12px">${tks.map((x) => `<button type="button" class="row no-icon" data-day-tk="${x.id}"><span class="row-main"><span class="row-title">${esc(x.title)}</span><span class="row-sub">${x.doneAt ? t('w.done') : t('w.tasks')}</span></span></button>`).join('')}</div>` : ''}
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn btn-soft" data-day-add="event">${icon('planning')}<span>${t('qa.event')}</span></button>
      <button type="button" class="btn btn-soft" data-day-add="task">${icon('task')}<span>${t('qa.task')}</span></button></div>`,
  });
  dlg.addEventListener('click', (e) => {
    const ev = e.target.closest('[data-day-ev]'); const tk = e.target.closest('[data-day-tk]'); const add = e.target.closest('[data-day-add]');
    if (ev) F.editEvent(ev.dataset.dayEv);
    if (tk) F.editTask(tk.dataset.dayTk);
    if (add) add.dataset.dayAdd === 'event' ? F.editEvent(null, { date: day }) : F.editTask(null, { due: day });
  });
}

function gallery() {
  const hidden = store.settings().widgets.filter((w) => !w.visible && WIDGETS[w.id]);
  const dlg = sheet({
    title: t('home.addWidget'),
    footerless: true,
    body: `<div class="gallery">${hidden.map((w) => `<button type="button" class="gallery-item" data-add="${w.id}" style="--wc:${cvar(WIDGETS[w.id].color)}">
      <span class="pill">${icon(WIDGETS[w.id].icon)}</span><span>${t(`w.${w.id}`)}</span>${icon('plus')}</button>`).join('')}</div>`,
  });
  dlg.addEventListener('click', (e) => {
    const b = e.target.closest('[data-add]');
    if (!b) return;
    setWidgets((ws) => { const w = ws.find((x) => x.id === b.dataset.add); w.visible = true; ws.splice(ws.indexOf(w), 1); ws.push(w); });
    closeSheet();
  });
}

export function handleAction(action, el, ctx) {
  const id = el.dataset.id;
  switch (action) {
    case 'customize': view.editing = true; ctx.rerender(); return true;
    case 'customize-done': view.editing = false; ctx.rerender(); return true;
    case 'prio-toggle': { const p = store.get('priorities', id); store.update('priorities', id, { done: !p.done }); return true; }
    case 'prio-edit': F.editPriority(id); return true;
    case 'prio-new': F.editPriority(); return true;
    case 'task-toggle': { const x = store.get('tasks', id); store.update('tasks', id, { doneAt: x.doneAt ? null : new Date().toISOString() }); return true; }
    case 'task-edit': F.editTask(id); return true;
    case 'task-new': F.editTask(null, el.dataset.day ? { due: el.dataset.day } : {}); return true;
    case 'habit-toggle': F.toggleHabit(id); return true;
    case 'habit-edit': F.editHabit(id); return true;
    case 'habit-add': F.editHabit(); return true;
    case 'event-edit': F.editEvent(id); return true;
    case 'event-add': F.editEvent(null, el.dataset.day ? { date: el.dataset.day } : {}); return true;
    case 'day-open': openDay(el.dataset.day); return true;
    case 'fin-add': F.editTransaction(); return true;
    case 'water-add': F.addWater(250); return true;
    case 'water-remove': F.addWater(-250); return true;
    case 'health-log': F.logHealth(el.dataset.type); return true;
    case 'goal-open': F.editGoal(id); return true;
    case 'goal-add': F.newGoal(); return true;
    case 'rem-toggle': store.update('reminders', id, { done: true }); toast(t('w.done')); return true;
    case 'rem-edit': F.editReminder(id); return true;
    case 'rem-add': F.editReminder(); return true;
    case 'w-hide': setWidgets((ws) => { ws.find((x) => x.id === id).visible = false; }); return true;
    case 'w-size': setWidgets((ws) => { ws.find((x) => x.id === id).size = el.dataset.size; }); return true;
    case 'w-gallery': gallery(); return true;
    default: return false;
  }
}

export function handleForm(name, form) {
  const input = form.querySelector('input[name="title"]');
  const title = input.value.trim();
  if (!title) { input.focus(); return true; }
  if (name === 'prio-add') {
    if (calc.prioritiesForDay().length >= 3) { toast(t('prio.max')); return true; }
    store.add('priorities', { title, day: k(), done: false, order: calc.prioritiesForDay().length });
  } else if (name === 'task-add') {
    store.add('tasks', { title, due: k(), priority: 'normal' });
  } else return false;
  return true;
}

// ---------- Glisser-déposer en mode modification ----------
export function mount(root) {
  const grid = root.querySelector('.widgets.is-editing');
  if (!grid) return;
  grid.addEventListener('pointerdown', (e) => {
    const grip = e.target.closest('[data-grip]');
    if (!grip || e.target.closest('button')) return;
    e.preventDefault();
    const card = grip.closest('.wg');
    card.classList.add('is-dragging');
    const move = (ev) => {
      ev.preventDefault();
      const over = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('.wg');
      if (!over || over === card || !grid.contains(over)) return;
      const r = over.getBoundingClientRect();
      const after = ev.clientY > r.bottom - r.height / 3 || (ev.clientX > r.left + r.width / 2 && ev.clientY > r.top + r.height / 3);
      grid.insertBefore(card, after ? over.nextSibling : over);
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      card.classList.remove('is-dragging');
      const order = [...grid.querySelectorAll('.wg')].map((n) => n.dataset.widget);
      setWidgets((ws) => [...order.map((oid) => ws.find((w) => w.id === oid)), ...ws.filter((w) => !order.includes(w.id))]);
    };
    window.addEventListener('pointermove', move, { passive: false });
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  });
}
