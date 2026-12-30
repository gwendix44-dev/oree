// Orée — tableau de bord « Aujourd'hui ».
import * as store from '../store.js';
import * as calc from '../calc.js';
import * as F from '../forms.js';
import { t, fmtDate, fmtMoney, fmtTime, fmtHours, fmtNumber, fmtLitres, fmtAgo, lang } from '../i18n.js';
import { esc, demoTag, toast } from '../ui.js';
import { icon } from '../icons.js';

const view = { customizing: false, weekOffset: 0, selectedDay: null };
export const startCustomizing = () => { view.customizing = true; };

const WIDGET_ICON = { priorities: 'star', agenda: 'planning', tasks: 'task', habits: 'repeat', week: 'planning', finance: 'finance', health: 'health', goals: 'goals', reminders: 'bell' };
const WIDGET_ROUTE = { agenda: 'planning', tasks: 'work', habits: 'personal', week: 'planning', finance: 'finance', health: 'health', goals: 'goals', reminders: 'planning' };

// ---------- En-tête : date, salutation, ligne du jour, progression ----------
function greeting() {
  const h = new Date().getHours();
  const key = h < 5 ? 'night' : h < 12 ? 'morning' : h < 18 ? 'afternoon' : h < 23 ? 'evening' : 'night';
  const name = store.settings().name;
  return `${t(`greet.${key}`)}${name ? `, ${esc(name)}` : ''}.`;
}

function dayLine() {
  const k = calc.todayKey();
  const events = calc.eventsForDay(k).filter((e) => e.start);
  const reminders = store.all('reminders').filter((r) => !r.done && r.at?.startsWith(k) && r.at.length > 11);
  const mins = [...events.map((e) => calc.toMinutes(e.start)), ...reminders.map((r) => calc.toMinutes(r.at.slice(11)))];
  const from = Math.min(6 * 60, ...mins.map((m) => Math.floor(m / 180) * 180));
  const to = 24 * 60;
  const pos = (m) => `${((m - from) / (to - from)) * 100}%`;
  const ticks = [];
  for (let m = from; m <= to; m += 180) ticks.push(m);
  const now = calc.nowMinutes();
  const label = (m) => (lang() === 'fr' ? `${m / 60}h` : `${String(m / 60 % 24).padStart(2, '0')}:00`);
  return `<div class="dayline" role="group" aria-label="${t('home.dayline')}">
    <div class="dl-track">
      <div class="dl-past" style="width:${now >= from ? pos(Math.min(now, to)) : '0%'}"></div>
      ${events.map((e) => {
        const s = calc.toMinutes(e.start); const en = e.end ? calc.toMinutes(e.end) : s + 60;
        return `<button type="button" class="dl-event" style="left:${pos(s)};width:calc(${pos(Math.min(en, to))} - ${pos(s)})" data-action="event-edit" data-id="${e.id}"
          aria-label="${esc(e.title)}, ${fmtTime(e.start)}"><span>${esc(e.title)}</span></button>`;
      }).join('')}
      ${reminders.map((r) => `<span class="dl-rem" style="left:${pos(calc.toMinutes(r.at.slice(11)))}" title="${esc(r.text)}"></span>`).join('')}
      ${now >= from && now <= to ? `<span class="dl-now" style="left:${pos(now)}" aria-label="${t('home.now')}"></span>` : ''}
    </div>
    <div class="dl-ticks" aria-hidden="true">${ticks.map((m) => `<span style="left:${pos(m)}">${label(m)}</span>`).join('')}</div>
  </div>`;
}

function hero() {
  const d = new Date();
  const p = calc.dailyProgress();
  const weekday = fmtDate(d, { weekday: 'long' });
  const date = fmtDate(d, { day: 'numeric', month: 'long' });
  let progress;
  if (p.total === 0) progress = `<p class="hero-progress-text">${t('home.progressEmpty')}</p>`;
  else progress = `<div class="hero-progress" role="progressbar" aria-valuemin="0" aria-valuemax="${p.total}" aria-valuenow="${p.done}" aria-label="${t('home.progress', p)}">
      <div class="bar gold"><i style="width:${p.ratio * 100}%"></i></div>
      <p class="hero-progress-text">${p.done === p.total ? t('home.progressAll') : t('home.progress', p)}</p></div>`;
  return `<section class="hero">
    <div class="hero-top">
      <div class="hero-date"><p class="hero-weekday">${weekday}</p><h1 class="hero-day">${date}</h1></div>
      <div class="hero-actions">
        <button type="button" class="btn btn-quiet ${view.customizing ? 'is-on' : ''}" aria-label="${t(view.customizing ? 'home.done' : 'home.customize')}" data-action="${view.customizing ? 'customize-done' : 'customize'}">
          ${icon(view.customizing ? 'check' : 'layout')}<span>${t(view.customizing ? 'home.done' : 'home.customize')}</span></button>
      </div>
    </div>
    <p class="hero-greet">${greeting()}</p>
    ${dayLine()}
    ${progress}
  </section>`;
}

// ---------- Blocs ----------
function wPriorities() {
  const list = calc.prioritiesForDay();
  return `${list.length ? `<ol class="prio-list" role="list">${list.map((p, i) => `
      <li class="prio ${p.done ? 'is-done' : ''}">
        <span class="prio-n" aria-hidden="true">${i + 1}</span>
        <button type="button" class="prio-text" data-action="prio-edit" data-id="${p.id}">${esc(p.title)}${demoTag(p)}</button>
        <button type="button" class="tick" data-action="prio-toggle" data-id="${p.id}" role="checkbox" aria-checked="${!!p.done}" aria-label="${esc(p.title)}">${icon('check')}</button>
      </li>`).join('')}</ol>` : `<p class="empty">${t('prio.empty')}</p>`}
    ${list.length < 3 ? inlineAdd('prio-add', t('prio.add')) : ''}`;
}

function inlineAdd(form, placeholder) {
  return `<form class="inline-add" data-form="${form}">
    <input type="text" name="title" placeholder="${esc(placeholder)}" aria-label="${esc(placeholder)}" maxlength="140" autocomplete="off" enterkeyhint="done">
    <button type="submit" class="icon-btn" aria-label="${esc(placeholder)}">${icon('plus')}</button></form>`;
}

function relDay(k) {
  const today = calc.todayKey();
  if (k === today) return t('agenda.today');
  if (k === calc.addDays(today, 1)) return t('agenda.tomorrow');
  return F.fmtDay(k);
}

function wAgenda() {
  const list = calc.upcomingEvents(4);
  if (!list.length) return `<p class="empty">${t('agenda.empty')}</p>${addBtn('event-add', 'agenda.add')}`;
  return `<ul class="agenda" role="list">${list.map((e) => {
    const d = calc.parseDay(e.date);
    return `<li><button type="button" class="agenda-row" data-action="event-edit" data-id="${e.id}">
      <span class="agenda-date" aria-hidden="true"><b>${d.getDate()}</b><small>${fmtDate(d, { month: 'short' })}</small></span>
      <span class="agenda-main"><span class="agenda-title">${esc(e.title)}${demoTag(e)}</span>
        <span class="agenda-meta">${relDay(e.date)}${e.start ? `, ${fmtTime(e.start)}${e.end ? `–${fmtTime(e.end)}` : ''}` : ''}${e.place ? `<span class="agenda-place">${icon('pin')}${esc(e.place)}</span>` : ''}</span></span>
    </button></li>`;
  }).join('')}</ul>${addBtn('event-add', 'agenda.add')}`;
}

function addBtn(action, key) {
  return `<button type="button" class="link-btn" data-action="${action}">${icon('plus')}<span>${t(key)}</span></button>`;
}

function taskRow(task, k) {
  const late = !task.doneAt && task.due && task.due < k;
  const meta = late ? `<span class="late">${t('tasks.late')}</span>` : task.due && task.due !== k ? `<span>${F.fmtDay(task.due)}</span>` : !task.due ? `<span>${t('tasks.noDate')}</span>` : '';
  return `<li class="check-row ${task.doneAt ? 'is-done' : ''} ${task.priority === 'high' ? 'is-high' : ''}">
    <button type="button" class="tick" data-action="task-toggle" data-id="${task.id}" role="checkbox" aria-checked="${!!task.doneAt}" aria-label="${esc(task.title)}">${icon('check')}</button>
    <button type="button" class="check-text" data-action="task-edit" data-id="${task.id}">${esc(task.title)}${demoTag(task)}${meta ? `<small>${meta}</small>` : ''}</button>
  </li>`;
}

function wTasks() {
  const k = calc.todayKey();
  const st = calc.taskStats(k);
  const relevant = store.all('tasks').filter((x) => !x.doneAt || calc.dayKey(new Date(x.doneAt)) === k);
  const sorted = calc.sortTasks(relevant, k);
  const shown = sorted.slice(0, 6);
  return `<p class="w-sub">${t('tasks.stats', st)}${st.overdue ? `, <span class="late">${t('tasks.overdue', { n: st.overdue })}</span>` : ''}</p>
    ${shown.length ? `<ul class="check-list" role="list">${shown.map((x) => taskRow(x, k)).join('')}</ul>` : `<p class="empty">${t('tasks.empty')}</p>`}
    ${sorted.length > 6 ? `<button type="button" class="link-btn" data-action="go" data-route="work">${t('tasks.more', { n: sorted.length - 6 })}</button>` : ''}
    ${inlineAdd('task-add', t('tasks.add'))}`;
}

function wHabits() {
  const habits = calc.activeHabits();
  if (!habits.length) return `<p class="empty">${t('habits.empty')}</p>${addBtn('habit-add', 'habits.add')}`;
  // Sept derniers jours en points, aujourd'hui à droite.
  const k = calc.todayKey();
  const days = Array.from({ length: 7 }, (_, i) => calc.addDays(k, i - 6));
  return `<ul class="habits" role="list">${habits.map((h) => {
    const streak = calc.habitStreak(h.id);
    const done = calc.habitDone(h.id);
    return `<li class="habit ${done ? 'is-done' : ''}">
      <button type="button" class="habit-name" data-action="habit-edit" data-id="${h.id}">${esc(h.name)}${demoTag(h)}</button>
      <span class="habit-days" aria-hidden="true">${days.slice(0, 6).map((d) => `<i class="${calc.habitDone(h.id, d) ? 'on' : ''}"></i>`).join('')}</span>
      <span class="habit-streak" title="${t('habits.streakLabel', { n: streak })}">${streak ? t('habits.streak', { n: streak }) : ''}</span>
      <button type="button" class="tick round" data-action="habit-toggle" data-id="${h.id}" role="checkbox" aria-checked="${done}" aria-label="${esc(h.name)}">${icon('check')}</button>
    </li>`;
  }).join('')}</ul>${addBtn('habit-add', 'habits.add')}`;
}

function wWeek() {
  const today = calc.todayKey();
  const start = calc.addDays(calc.weekStart(today), view.weekOffset * 7);
  const days = Array.from({ length: 7 }, (_, i) => calc.addDays(start, i));
  const sel = view.selectedDay && days.includes(view.selectedDay) ? view.selectedDay : days.includes(today) ? today : days[0];
  const tasks = store.all('tasks');
  const evs = (k) => calc.eventsForDay(k);
  const tks = (k) => tasks.filter((x) => x.due === k);
  const range = `${fmtDate(calc.parseDay(days[0]), { day: 'numeric', month: 'short' })} – ${fmtDate(calc.parseDay(days[6]), { day: 'numeric', month: 'short' })}`;
  const selEv = evs(sel); const selTk = tks(sel);
  return `<div class="week-nav">
      <button type="button" class="icon-btn" data-action="week-prev" aria-label="${t('week.prev')}">${icon('left')}</button>
      <span class="week-range">${range}</span>
      <button type="button" class="icon-btn" data-action="week-next" aria-label="${t('week.next')}">${icon('right')}</button>
    </div>
    <div class="week" role="tablist">${days.map((k) => {
      const d = calc.parseDay(k); const ne = evs(k).length; const nt = tks(k).filter((x) => !x.doneAt).length;
      return `<button type="button" role="tab" aria-selected="${k === sel}" class="wd ${k === today ? 'is-today' : ''} ${k === sel ? 'is-sel' : ''}" data-action="week-day" data-day="${k}"
          aria-label="${fmtDate(d, { weekday: 'long', day: 'numeric', month: 'long' })}, ${t('week.events', { n: ne })}, ${t('week.tasks', { n: nt })}">
        <span class="wd-name">${fmtDate(d, { weekday: 'narrow' })}</span><span class="wd-num">${d.getDate()}</span>
        <span class="wd-dots">${'<i class="ev"></i>'.repeat(Math.min(ne, 3))}${'<i class="tk"></i>'.repeat(Math.min(nt, 3 - Math.min(ne, 3)))}</span>
      </button>`;
    }).join('')}</div>
    <div class="week-detail" role="tabpanel">
      ${!selEv.length && !selTk.length ? `<p class="empty">${t('week.nothing')}</p>` : ''}
      ${selEv.length ? `<ul class="mini-list" role="list">${selEv.map((e) => `<li><button type="button" data-action="event-edit" data-id="${e.id}">
        <span class="mini-time">${e.start ? fmtTime(e.start) : t('agenda.allDay')}</span><span>${esc(e.title)}${demoTag(e)}</span></button></li>`).join('')}</ul>` : ''}
      ${selTk.length ? `<ul class="check-list compact" role="list">${selTk.map((x) => taskRow(x, today)).join('')}</ul>` : ''}
      <div class="row-gap">
        <button type="button" class="link-btn" data-action="event-add" data-day="${sel}">${icon('plus')}<span>${t('qa.event')}</span></button>
        <button type="button" class="link-btn" data-action="task-new" data-day="${sel}">${icon('plus')}<span>${t('qa.task')}</span></button>
      </div>
    </div>`;
}

function wFinance() {
  const d = new Date();
  const m = calc.currentMonthFinance();
  const prefix = calc.todayKey().slice(0, 7);
  const tx = store.all('transactions').filter((x) => x.date?.startsWith(prefix) && calc.countsInBudget(x)).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  const b = store.settings().bank;
  const sync = b.updatedAt ? `<p class="w-foot">${icon('sync')}${t('bank.synced', { when: fmtAgo(b.updatedAt) })}</p>` : '';
  if (!tx.length) return `<p class="empty">${t('fin.empty')}</p>${addBtn('fin-add', 'fin.add')}${sync}`;
  const max = Math.max(m.income, m.expense, 1);
  const hasDemo = tx.some((x) => x.demo);
  return `<div class="fin-balance">
      <p class="w-sub">${t('fin.balance')}, ${fmtDate(d, { month: 'long' })}${hasDemo ? `<span class="tag-demo">${t('demo')}</span>` : ''}</p>
      <p class="big-num ${m.balance < 0 ? 'neg' : ''}">${fmtMoney(m.balance)}</p>
    </div>
    <dl class="fin-bars">
      <div><dt>${t('fin.income')}</dt><dd><span class="bar moss"><i style="width:${(m.income / max) * 100}%"></i></span><b>${fmtMoney(m.income)}</b></dd></div>
      <div><dt>${t('fin.expense')}</dt><dd><span class="bar gold"><i style="width:${(m.expense / max) * 100}%"></i></span><b>${fmtMoney(m.expense)}</b></dd></div>
    </dl>
    <ul class="mini-list" role="list">${tx.slice(0, 3).map((x) => `<li><button type="button" data-action="fin-edit" data-id="${x.id}">
      <span class="mini-time">${calc.parseDay(x.date).getDate()}</span>
      <span class="mini-main">${esc(x.label || t(`cat.${x.category}`))}${demoTag(x)}</span>
      <span class="mini-amount ${x.kind === 'income' ? 'pos' : ''}">${x.kind === 'income' ? '+' : '−'}${fmtMoney(x.amount)}</span></button></li>`).join('')}</ul>
    ${addBtn('fin-add', 'fin.add')}${sync}`;
}

function wHealth() {
  const goal = store.settings().waterGoal || 2000;
  const water = calc.waterForDay();
  const glasses = Math.ceil(goal / 250);
  const filled = Math.floor(water / 250);
  const sleep = calc.latestHealth('sleep');
  const weight = calc.latestHealth('weight');
  const when = (h) => (h.day === calc.todayKey() ? t('agenda.today') : F.fmtDay(h.day));
  return `<div class="water">
      <div class="water-head"><span class="w-label">${icon('drop')}${t('health.water')}</span>
        <span class="water-val">${t('health.waterOf', { v: fmtLitres(water), g: fmtLitres(goal) })}</span></div>
      <div class="drops" role="img" aria-label="${t('health.waterOf', { v: fmtLitres(water), g: fmtLitres(goal) })}">
        ${Array.from({ length: glasses }, (_, i) => `<i class="${i < filled ? 'on' : ''}"></i>`).join('')}
        ${filled > glasses ? `<b>+${filled - glasses}</b>` : ''}</div>
      <div class="water-actions">
        <button type="button" class="icon-btn" data-action="water-remove" aria-label="${t('health.removeWater')}" ${water ? '' : 'disabled'}><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M5 12h14"/></svg></button>
        <button type="button" class="btn btn-soft" data-action="water-add">${t('health.addWater')}</button>
      </div>
    </div>
    <dl class="stats2">
      <div><dt>${icon('moon')}${t('health.sleep')}</dt>
        <dd>${sleep ? `<b>${fmtHours(sleep.value)}</b><small>${when(sleep)}${demoTag(sleep)}</small>` : `<small>${t('health.none')}</small>`}</dd>
        <button type="button" class="link-btn" data-action="health-log" data-type="sleep">${t('health.log')}</button></div>
      <div><dt>${icon('scale')}${t('health.weight')}</dt>
        <dd>${weight ? `<b>${fmtNumber(weight.value)} kg</b><small>${when(weight)}${demoTag(weight)}</small>` : `<small>${t('health.none')}</small>`}</dd>
        <button type="button" class="link-btn" data-action="health-log" data-type="weight">${t('health.log')}</button></div>
    </dl>`;
}

function wGoals() {
  const goals = calc.activeGoals().slice(0, 4);
  if (!goals.length) return `<p class="empty">${t('goals.empty')}</p>${addBtn('goal-add', 'goals.add')}`;
  const k = calc.todayKey();
  return `<ul class="goals" role="list">${goals.map((g) => {
    const p = calc.goalProgress(g); const steps = calc.stepsFor(g.id);
    const late = calc.goalStatus(g, k) === 'late';
    return `<li><button type="button" class="goal" data-action="goal-open" data-id="${g.id}">
      <span class="goal-top"><span class="goal-title">${esc(g.title)}${demoTag(g)}</span><span class="goal-pct">${Math.round(p * 100)} %</span></span>
      <span class="bar gold thin"><i style="width:${p * 100}%"></i></span>
      <span class="goal-meta">${steps.length ? t('goals.steps', { done: steps.filter((s) => s.done).length, total: steps.length }) : t('goals.noSteps')}
        ${g.deadline ? `<span class="${late ? 'late' : ''}">${late ? t('goals.late') : t('goals.due', { d: F.fmtDay(g.deadline) })}</span>` : ''}</span>
    </button></li>`;
  }).join('')}</ul>${addBtn('goal-add', 'goals.add')}`;
}

function wReminders() {
  const list = calc.upcomingReminders(5);
  const nowIso = `${calc.todayKey()}T${String(new Date().getHours()).padStart(2, '0')}:${String(new Date().getMinutes()).padStart(2, '0')}`;
  if (!list.length) return `<p class="empty">${t('rem.empty')}</p>${addBtn('rem-add', 'rem.add')}`;
  return `<ul class="check-list" role="list">${list.map((r) => {
    const [d, tm] = r.at.split('T'); const past = r.at < nowIso;
    return `<li class="check-row">
      <button type="button" class="tick" data-action="rem-toggle" data-id="${r.id}" role="checkbox" aria-checked="false" aria-label="${esc(r.text)}">${icon('check')}</button>
      <button type="button" class="check-text" data-action="rem-edit" data-id="${r.id}">${esc(r.text)}${demoTag(r)}<small class="${past ? 'late' : ''}">${relDay(d)}, ${fmtTime(tm)}</small></button>
    </li>`;
  }).join('')}</ul>${addBtn('rem-add', 'rem.add')}`;
}

const RENDER = { priorities: wPriorities, agenda: wAgenda, tasks: wTasks, habits: wHabits, week: wWeek, finance: wFinance, health: wHealth, goals: wGoals, reminders: wReminders };

function widget(w, i, n) {
  const c = view.customizing;
  if (!w.visible && !c) return '';
  return `<article class="w w-${w.id} ${w.wide ? 'is-wide' : ''} ${w.visible ? '' : 'is-hidden'}" data-widget="${w.id}" aria-labelledby="wt-${w.id}">
    <header class="w-head">
      ${c ? `<button type="button" class="grip" data-grip aria-label="${t('home.drag')} : ${t(`w.${w.id}`)}">${icon('grip')}</button>` : ''}
      <h2 id="wt-${w.id}">${icon(WIDGET_ICON[w.id])}<span>${t(`w.${w.id}`)}</span></h2>
      ${c ? `<div class="w-tools">
          <button type="button" class="icon-btn sm" data-action="w-up" data-id="${w.id}" aria-label="${t('home.moveUp')}" ${i === 0 ? 'disabled' : ''}>${icon('up')}</button>
          <button type="button" class="icon-btn sm" data-action="w-down" data-id="${w.id}" aria-label="${t('home.moveDown')}" ${i === n - 1 ? 'disabled' : ''}>${icon('down')}</button>
          <button type="button" class="icon-btn sm only-wide ${w.wide ? 'is-on' : ''}" data-action="w-wide" data-id="${w.id}" aria-pressed="${!!w.wide}" aria-label="${t('home.wide')}">${icon('widen')}</button>
          <button type="button" class="icon-btn sm ${w.visible ? '' : 'is-off'}" data-action="w-vis" data-id="${w.id}" aria-pressed="${w.visible}" aria-label="${t(w.visible ? 'home.hide' : 'home.show')}">${icon(w.visible ? 'eye' : 'eyeOff')}</button>
        </div>` : WIDGET_ROUTE[w.id] ? `<button type="button" class="icon-btn sm ghost" data-action="go" data-route="${WIDGET_ROUTE[w.id]}" aria-label="${t(`nav.${WIDGET_ROUTE[w.id]}`)}">${icon('right')}</button>` : ''}
    </header>
    <div class="w-body" ${c ? 'inert' : ''}>${RENDER[w.id]()}</div>
  </article>`;
}

export function render() {
  const widgets = store.settings().widgets;
  return `${hero()}
    ${view.customizing ? `<p class="customize-hint">${t('home.customizeHint')}</p>` : ''}
    <div class="widgets ${view.customizing ? 'is-customizing' : ''}">${widgets.map((w, i) => widget(w, i, widgets.length)).join('')}</div>`;
}

// ---------- Actions ----------
function setWidgets(fn) {
  const ws = store.settings().widgets.map((w) => ({ ...w }));
  store.setSettings({ widgets: fn(ws) || ws });
}

export function handleAction(action, el, ctx) {
  const id = el.dataset.id;
  switch (action) {
    case 'customize': view.customizing = true; ctx.rerender(); return true;
    case 'customize-done': view.customizing = false; ctx.rerender(); return true;
    case 'prio-toggle': { const p = store.get('priorities', id); store.update('priorities', id, { done: !p.done }); return true; }
    case 'prio-edit': F.editPriority(id); return true;
    case 'task-toggle': { const x = store.get('tasks', id); store.update('tasks', id, { doneAt: x.doneAt ? null : new Date().toISOString() }); return true; }
    case 'task-edit': F.editTask(id); return true;
    case 'task-new': F.editTask(null, { due: el.dataset.day }); return true;
    case 'habit-toggle': F.toggleHabit(id); return true;
    case 'habit-edit': F.editHabit(id); return true;
    case 'habit-add': F.editHabit(); return true;
    case 'event-edit': F.editEvent(id); return true;
    case 'event-add': F.editEvent(null, el.dataset.day ? { date: el.dataset.day } : {}); return true;
    case 'week-prev': view.weekOffset--; view.selectedDay = null; ctx.rerender(); return true;
    case 'week-next': view.weekOffset++; view.selectedDay = null; ctx.rerender(); return true;
    case 'week-day': view.selectedDay = el.dataset.day; ctx.rerender(); return true;
    case 'fin-add': F.editTransaction(); return true;
    case 'fin-edit': F.editTransaction(id); return true;
    case 'water-add': F.addWater(250); return true;
    case 'water-remove': F.addWater(-250); return true;
    case 'health-log': F.logHealth(el.dataset.type); return true;
    case 'goal-open': F.editGoal(id); return true;
    case 'goal-add': F.newGoal(); return true;
    case 'rem-toggle': store.update('reminders', id, { done: true }); toast('✓'); return true;
    case 'rem-edit': F.editReminder(id); return true;
    case 'rem-add': F.editReminder(); return true;
    case 'w-vis': setWidgets((ws) => { const w = ws.find((x) => x.id === id); w.visible = !w.visible; }); return true;
    case 'w-wide': setWidgets((ws) => { const w = ws.find((x) => x.id === id); w.wide = !w.wide; }); return true;
    case 'w-up': case 'w-down': setWidgets((ws) => {
      const i = ws.findIndex((x) => x.id === id); const j = action === 'w-up' ? i - 1 : i + 1;
      if (j < 0 || j >= ws.length) return; [ws[i], ws[j]] = [ws[j], ws[i]];
    }); requestAnimationFrame(() => document.querySelector(`[data-widget="${id}"] [data-action="${action}"]:not([disabled])`)?.focus()); return true;
    default: return false;
  }
}

export function handleForm(name, form) {
  const input = form.querySelector('input[name="title"]');
  const title = input.value.trim();
  if (!title) { input.focus(); return true; }
  if (name === 'prio-add') {
    if (calc.prioritiesForDay().length >= 3) { toast(t('prio.max')); return true; }
    store.add('priorities', { title, day: calc.todayKey(), done: false, order: calc.prioritiesForDay().length });
  } else if (name === 'task-add') {
    store.add('tasks', { title, due: calc.todayKey(), priority: 'normal' });
  } else return false;
  return true;
}

// ---------- Glisser-déposer des blocs (poignée) ----------
export function mount(root) {
  const grid = root.querySelector('.widgets.is-customizing');
  if (!grid) return;
  grid.addEventListener('pointerdown', (e) => {
    const grip = e.target.closest('[data-grip]');
    if (!grip) return;
    e.preventDefault();
    const card = grip.closest('.w');
    card.classList.add('is-dragging');
    // Écoute sur la fenêtre : déplacer la carte dans le DOM ferait perdre la capture du pointeur.
    const move = (ev) => {
      ev.preventDefault();
      const over = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('.w');
      if (!over || over === card || !grid.contains(over)) return;
      const r = over.getBoundingClientRect();
      const after = ev.clientY > r.top + r.height / 2;
      grid.insertBefore(card, after ? over.nextSibling : over);
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      card.classList.remove('is-dragging');
      const order = [...grid.querySelectorAll('.w')].map((n) => n.dataset.widget);
      setWidgets((ws) => order.map((oid) => ws.find((w) => w.id === oid)));
    };
    window.addEventListener('pointermove', move, { passive: false });
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  });
}
