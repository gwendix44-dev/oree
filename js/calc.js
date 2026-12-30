// Orée — tous les calculs, purs et testables.
import * as store from './store.js';

// ---------- Dates (clé locale AAAA-MM-JJ) ----------
const pad = (n) => String(n).padStart(2, '0');
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const todayKey = () => dayKey(new Date());
export const parseDay = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (k, n) => { const d = parseDay(k); d.setDate(d.getDate() + n); return dayKey(d); };
export const nowMinutes = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
export const toMinutes = (hhmm) => { if (!hhmm) return null; const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };

// Lundi de la semaine contenant le jour k.
export const weekStart = (k) => { const d = parseDay(k); const wd = (d.getDay() + 6) % 7; return addDays(k, -wd); };

// ---------- Tâches ----------
// Une tâche compte pour un jour si elle est due ce jour-là ou avant,
// et qu'elle est encore ouverte ou a été terminée ce jour-là.
export function tasksForDay(k = todayKey()) {
  return store.all('tasks').filter((t) => t.due && t.due <= k && (!t.doneAt || dayKey(new Date(t.doneAt)) === k));
}

export function taskStats(k = todayKey()) {
  const tasks = store.all('tasks');
  const open = tasks.filter((t) => !t.doneAt);
  return {
    open: open.length,
    overdue: open.filter((t) => t.due && t.due < k).length,
    dueToday: open.filter((t) => t.due === k).length,
    doneToday: tasks.filter((t) => t.doneAt && dayKey(new Date(t.doneAt)) === k).length,
  };
}

// Ordre d'affichage : en retard, aujourd'hui, à venir, sans date ; puis priorité.
const PRIO = { high: 0, normal: 1, low: 2 };
export function sortTasks(list, k = todayKey()) {
  const bucket = (t) => (t.doneAt ? 4 : !t.due ? 3 : t.due < k ? 0 : t.due === k ? 1 : 2);
  return [...list].sort((a, b) =>
    bucket(a) - bucket(b) ||
    (PRIO[a.priority || 'normal'] - PRIO[b.priority || 'normal']) ||
    (a.due || '').localeCompare(b.due || '') ||
    a.createdAt.localeCompare(b.createdAt));
}

// ---------- Priorités ----------
export const prioritiesForDay = (k = todayKey()) =>
  store.all('priorities').filter((p) => p.day === k).sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.createdAt.localeCompare(b.createdAt));

// ---------- Habitudes ----------
export const activeHabits = () => store.all('habits').filter((h) => !h.archived);
export const habitDone = (habitId, k = todayKey()) => store.all('habitLogs').some((l) => l.habitId === habitId && l.day === k);

export function habitStreak(habitId, k = todayKey()) {
  const days = new Set(store.all('habitLogs').filter((l) => l.habitId === habitId).map((l) => l.day));
  let cur = days.has(k) ? k : addDays(k, -1); // aujourd'hui pas encore fait : la série tient encore
  let n = 0;
  while (days.has(cur)) { n++; cur = addDays(cur, -1); }
  return n;
}

// ---------- Progression du jour ----------
export function dailyProgress(k = todayKey()) {
  const pr = prioritiesForDay(k);
  const tasks = tasksForDay(k);
  const habits = activeHabits();
  const items = [
    ...pr.map((p) => !!p.done),
    ...tasks.map((t) => !!t.doneAt),
    ...habits.map((h) => habitDone(h.id, k)),
  ];
  const done = items.filter(Boolean).length;
  return { done, total: items.length, ratio: items.length ? done / items.length : null };
}

// ---------- Agenda ----------
export function eventsForDay(k) {
  return store.all('events').filter((e) => e.date === k).sort((a, b) => (a.start || '99').localeCompare(b.start || '99'));
}

export function upcomingEvents(limit = 4, k = todayKey()) {
  const now = nowMinutes();
  return store.all('events')
    .filter((e) => e.date > k || (e.date === k && (!e.end && !e.start ? true : toMinutes(e.end || e.start) >= now)))
    .sort((a, b) => a.date.localeCompare(b.date) || (a.start || '99').localeCompare(b.start || '99'))
    .slice(0, limit);
}

export function upcomingReminders(limit = 5) {
  return store.all('reminders')
    .filter((r) => !r.done)
    .sort((a, b) => (a.at || '').localeCompare(b.at || ''))
    .slice(0, limit);
}

// ---------- Finances (centimes entiers) ----------
// Les virements entre tes propres comptes (vers une poche, l'épargne…) ne sont ni des revenus ni des dépenses.
export const countsInBudget = (t) => t.category !== 'transfer';

export function monthTransactions(year, month) {
  const prefix = `${year}-${pad(month + 1)}`;
  return store.all('transactions').filter((t) => t.date?.startsWith(prefix));
}

export function monthFinance(year, month) {
  let income = 0, expense = 0;
  monthTransactions(year, month).forEach((t) => {
    if (!countsInBudget(t)) return;
    if (t.kind === 'income') income += t.amount; else expense += t.amount;
  });
  return { income, expense, balance: income - expense };
}

// Dépenses par catégorie, triées de la plus grosse à la plus petite.
export function expensesByCategory(year, month) {
  const map = {};
  monthTransactions(year, month).forEach((t) => {
    if (t.kind !== 'expense' || !countsInBudget(t)) return;
    map[t.category || 'other'] = (map[t.category || 'other'] || 0) + t.amount;
  });
  return Object.entries(map).map(([category, amount]) => ({ category, amount })).sort((a, b) => b.amount - a.amount);
}

// Part du mois écoulée (pour savoir si un budget est en avance sur le rythme).
export function monthElapsed(year, month, now = new Date()) {
  if (year !== now.getFullYear() || month !== now.getMonth()) return (year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth())) ? 1 : 0;
  const days = new Date(year, month + 1, 0).getDate();
  return (now.getDate() - 1 + now.getHours() / 24) / days;
}

export function currentMonthFinance() {
  const d = new Date();
  return monthFinance(d.getFullYear(), d.getMonth());
}

// ---------- Budget du quotidien ----------
const isExpense = (t) => t.kind === 'expense' && countsInBudget(t);
const sumBudgets = () => Object.values(store.settings().budgets || {}).reduce((s, v) => s + (v || 0), 0);
export const spentOn = (from, to = from) => store.all('transactions')
  .filter((t) => isExpense(t) && t.date >= from && t.date <= to).reduce((s, t) => s + t.amount, 0);

// Reste à dépenser = somme des budgets − toutes les dépenses du mois (null sans budget).
export function leftToSpend(now = new Date()) {
  const k = dayKey(now);
  const budget = sumBudgets();
  const month = spentOn(`${k.slice(0, 8)}01`, k);
  const left = budget ? budget - month : null;
  const daysLeft = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() - now.getDate() + 1;
  return { budget, left, month, today: spentOn(k), week: spentOn(addDays(k, -6), k),
    perDay: left == null ? null : Math.max(0, Math.floor(left / daysLeft)) };
}

// Budget base zéro : revenus reçus ce mois − budgets − versements prévus aux cagnottes.
export function toAllocate(now = new Date(), budgets = sumBudgets(), savings = store.all('pots').reduce((s, p) => s + (p.monthly || 0), 0)) {
  const income = monthFinance(now.getFullYear(), now.getMonth()).income;
  return { income, budgets, savings, left: income - budgets - savings };
}

// Série sans achat : les abonnements sont prélevés sans décision du jour, ils ne cassent pas la série.
const isPurchase = (t) => isExpense(t) && t.category !== 'subscriptions';
export function noSpendStreak(k = todayKey()) {
  const tx = store.all('transactions');
  if (!tx.length) return null;
  const first = tx.reduce((m, t) => (t.date && t.date < m ? t.date : m), k);
  const bought = new Set(tx.filter(isPurchase).map((t) => t.date));
  let n = 0;
  for (let d = k; d >= first && !bought.has(d); d = addDays(d, -1)) n++;
  const week = Array.from({ length: 7 }, (_, i) => { const day = addDays(k, i - 6); return { day, free: day >= first && !bought.has(day) }; });
  return { n, today: !bought.has(k), week };
}

// Une cagnotte reliée à un coffre Revolut suit son solde ; sinon, montant saisi.
export const potBalance = (p) => (p.accountId ? store.get('bankAccounts', p.accountId)?.balance ?? null : p.amount || 0);

// Texte « 12,50 » ou « 12.5 » → 1250 centimes. null si invalide.
export function parseAmount(str) {
  if (str == null) return null;
  const s = String(str).replace(/\s|€/g, '').replace(',', '.');
  if (!/^\d+(\.\d{0,2})?$/.test(s)) return null;
  const cents = Math.round(parseFloat(s) * 100);
  return cents > 0 ? cents : null;
}

// ---------- Santé ----------
export function waterForDay(k = todayKey()) {
  return store.all('health').filter((h) => h.type === 'water' && h.day === k).reduce((s, h) => s + h.value, 0);
}

export function latestHealth(type) {
  return store.all('health').filter((h) => h.type === type)
    .sort((a, b) => b.day.localeCompare(a.day) || b.createdAt.localeCompare(a.createdAt))[0] || null;
}

// ---------- Objectifs ----------
export const stepsFor = (goalId) =>
  store.all('steps').filter((s) => s.goalId === goalId).sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.createdAt.localeCompare(b.createdAt));

export function goalProgress(goal) {
  if (goal.status === 'done') return 1;
  const steps = stepsFor(goal.id);
  if (!steps.length) return 0;
  return steps.filter((s) => s.done).length / steps.length;
}

export function goalStatus(goal, k = todayKey()) {
  if (goal.status === 'done' || goalProgress(goal) === 1) return 'done';
  if (goal.deadline && goal.deadline < k) return 'late';
  return goalProgress(goal) > 0 ? 'active' : 'todo';
}

export function activeGoals() {
  const prio = { high: 0, normal: 1, low: 2 };
  return store.all('goals')
    .filter((g) => goalStatus(g) !== 'done')
    .sort((a, b) => prio[a.priority || 'normal'] - prio[b.priority || 'normal'] || (a.deadline || '9').localeCompare(b.deadline || '9'));
}
