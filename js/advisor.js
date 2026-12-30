// Orée — passerelle vers le Conseiller (page Claude sur claude.ai, via l'abonnement de l'utilisateur).
// Orée prépare un résumé financier sans identifiant bancaire, le copie, puis ouvre le Conseiller où il est collé.
import * as store from './store.js';
import * as calc from './calc.js';
import { t } from './i18n.js';
import { sheet, toast, esc } from './ui.js';

export const ADVISOR_URL = 'https://claude.ai/artifact/YapQg2RhhM2xJSy6pHLErk';

const eur = (cents) => Math.round(cents) / 100;
const pad = (n) => String(n).padStart(2, '0');

export function buildSummary(question) {
  const now = new Date();
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const m = calc.monthFinance(d.getFullYear(), d.getMonth());
    const byCategory = {};
    calc.expensesByCategory(d.getFullYear(), d.getMonth()).forEach((r) => { if (r.category !== 'transfer') byCategory[t(`cat.${r.category}`)] = eur(r.amount); });
    if (m.income || m.expense) months.push({ month: `${d.getFullYear()}-${pad(d.getMonth() + 1)}`, income: eur(m.income), expense: eur(m.expense), balance: eur(m.balance), byCategory });
  }

  const cur = calc.monthTransactions(now.getFullYear(), now.getMonth())
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 200)
    .map((x) => ({ date: x.date, label: x.label || t(`cat.${x.category}`), amount: eur(x.kind === 'income' ? x.amount : -x.amount), category: t(`cat.${x.category || 'other'}`), ...(x.pending ? { pending: true } : {}) }));

  // Dépenses récurrentes : même libellé sur au moins 2 des 3 derniers mois (abonnements, loyers…).
  const seen = {};
  for (let i = 0; i < 3; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    calc.monthTransactions(d.getFullYear(), d.getMonth()).filter((x) => x.kind === 'expense' && x.category !== 'transfer').forEach((x) => {
      const k = (x.label || '').toLowerCase().trim(); if (!k) return;
      (seen[k] ??= { label: x.label, months: new Set(), total: 0, n: 0 });
      seen[k].months.add(i); seen[k].total += x.amount; seen[k].n++;
    });
  }
  const recurring = Object.values(seen).filter((r) => r.months.size >= 2).map((r) => ({ label: r.label, average: eur(r.total / r.n), months: r.months.size }));

  const budgets = {};
  Object.entries(store.settings().budgets || {}).forEach(([c, v]) => { budgets[t(`cat.${c}`)] = eur(v); });

  const goals = store.all('goals').filter((g) => g.domain === 'finance' && calc.goalStatus(g) !== 'done')
    .map((g) => ({ title: g.title, progress: Math.round(calc.goalProgress(g) * 100), deadline: g.deadline || null }));

  const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const data = {
    app: 'oree-summary', v: 1,
    generatedAt: now.toISOString(),
    name: store.settings().name || null,
    currency: 'EUR',
    accounts: store.all('bankAccounts').map((a) => ({ name: a.name || a.product || 'Compte', balance: a.balance != null ? eur(a.balance) : null })),
    bankUpdatedAt: store.settings().bank.updatedAt || null,
    months,
    currentMonth: { month: `${now.getFullYear()}-${pad(now.getMonth() + 1)}`, day: now.getDate(), daysInMonth: days, transactions: cur },
    recurring, budgets, goals,
    notes: 'Montants en euros. Négatif = dépense. Les virements internes sont exclus des revenus et dépenses.',
  };
  if (question) data.question = question;
  return JSON.stringify(data);
}

export async function openAdvisor(question) {
  const text = buildSummary(question);
  // La fenêtre s'ouvre tout de suite (sinon le navigateur la bloque), le copier suit.
  const win = window.open(ADVISOR_URL, '_blank');
  if (win) win.opener = null;
  try {
    await navigator.clipboard.writeText(text);
    toast(t('adv.copied'));
  } catch {
    // Copie refusée : on affiche le texte à copier à la main.
    sheet({
      title: t('adv.title'),
      footerless: true,
      body: `<p class="sheet-lead">${t('adv.manual')}</p><textarea readonly rows="8" style="width:100%" aria-label="${t('adv.title')}">${esc(text)}</textarea>
        <p style="margin-top:12px"><a class="btn btn-primary" href="${ADVISOR_URL}" target="_blank" rel="noopener">${t('adv.open')}</a></p>`,
      onOpen: (dlg) => dlg.querySelector('textarea').select(),
    });
  }
}
