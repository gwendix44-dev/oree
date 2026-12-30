// Orée — synchronisation bancaire (Revolut via Enable Banking, exécutée par GitHub Actions dans oree-data).
// L'appli ne détient aucune clé bancaire : elle déclenche le workflow et lit le fichier chiffré qu'il produit.
import * as store from './store.js';
import { decryptJSON, forgetKeys } from './crypto.js';

const WORKFLOW = 'banque.yml';
const API = 'https://api.github.com';

export class BankError extends Error {
  constructor(code, detail) { super(code); this.code = code; this.detail = detail; }
}

const repo = () => store.settings().bank.repo;
export const isConfigured = () => !!(store.secrets().ghToken && store.secrets().passphrase);

store.subscribe((e) => { if (e.col === 'secrets') forgetKeys(); });

async function gh(path, opts = {}) {
  const token = store.secrets().ghToken;
  if (!token) throw new BankError('no_token');
  let res;
  try {
    res = await fetch(`${API}/repos/${repo()}${path}`, {
      ...opts,
      cache: 'no-store',
      headers: { Authorization: `Bearer ${token}`, Accept: opts.raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(opts.body ? { 'Content-Type': 'application/json' } : {}) },
    });
  } catch { throw new BankError('offline'); }
  if (res.status === 401) throw new BankError('bad_token');
  if (res.status === 403 || res.status === 404) throw new BankError(res.status === 404 && opts.allow404 ? 'missing' : 'forbidden', res.status);
  if (!res.ok) throw new BankError('github', res.status);
  if (res.status === 204) return null;
  return opts.raw ? res.text() : res.json();
}

async function readJSON(path) {
  try { return JSON.parse(await gh(`/contents/${path}?ref=main`, { raw: true, allow404: true })); }
  catch (e) { if (e.code === 'missing') return null; throw e; }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Lance le workflow puis attend sa fin (environ 30 à 60 s).
async function runWorkflow(inputs, onStep) {
  const since = Date.now() - 5000;
  await gh(`/actions/workflows/${WORKFLOW}/dispatches`, { method: 'POST', body: JSON.stringify({ ref: 'main', inputs }) });
  onStep?.('queued');
  const deadline = Date.now() + 4 * 60_000;
  let run = null;
  while (Date.now() < deadline) {
    await sleep(run ? 4000 : 2500);
    const list = await gh(`/actions/workflows/${WORKFLOW}/runs?event=workflow_dispatch&per_page=5`);
    run = list.workflow_runs.find((r) => Date.parse(r.created_at) >= since) || null;
    if (!run) continue;
    onStep?.(run.status);
    if (run.status === 'completed') {
      if (run.conclusion !== 'success') throw new BankError('run_failed', run.html_url);
      return run;
    }
  }
  throw new BankError('timeout');
}

// ---------- Catégorisation ----------
const RULES = [
  ['food', /carrefour|leclerc|lidl|auchan|intermarch|super u|hyper u|monoprix|franprix|casino|picard|biocoop|grand frais|aldi|boulang|patisser|mcdonald|burger king|kfc|quick|uber ?eats|deliveroo|just ?eat|starbucks|subway|domino|o'?tacos|sushi|restaurant|brasserie|cafe|café|bakery|five guys/i],
  ['subscriptions', /netflix|spotify|deezer|prime video|amazon prime|apple\.com|icloud|google (one|play|storage)|youtube|disney|canal\+|free mobile|free telecom|sfr|orange|bouygues|sosh|red by|revolut (premium|metal|plus)|claude|anthropic|openai|chatgpt|adobe|microsoft|notion|github/i],
  ['transport', /sncf|ouigo|tgv|ter |trainline|ratp|semitan|\btan\b|uber(?! ?eats)|bolt|heetch|blablacar|flixbus|total ?energies|esso|shell|\bbp\b|avia|parking|indigo|lime|tier|dott|navigo|bicloo/i],
  ['travel', /airbnb|booking\.com|hostelworld|hostel|hotel|hôtel|ryanair|easyjet|air ?france|klm|vueling|transavia|volotea|lufthansa|wizz|edelweiss|swiss|deutsche bahn|\bdb\b|sbb|trenitalia|renfe|eurostar|omio|expedia|skyscanner|kiwi\.com/i],
  ['leisure', /cin[eé]ma|path[eé]|ugc|gaumont|fnac|steam|playstation|nintendo|xbox|epic games|winamax|betclic|parions|unibet|bowling|concert|ticketmaster|festival|mus[eé]e|escape/i],
  ['shopping', /amazon|zara|h&m|uniqlo|primark|action|ikea|leroy|castorama|cdiscount|aliexpress|temu|shein|vinted|decathlon|boulanger|darty|apple store|sephora|nocibe|jd sports|snipes/i],
  ['health', /pharmacie|pharmacy|docteur|m[eé]decin|doctolib|mutuelle|dentist|opticien|laboratoire|kin[eé]|ostéo|osteo|hopital|hôpital|clinique/i],
];
const INCOME_RULES = [
  ['missions', /int[eé]rim|adecco|randstad|manpower|staffmatch|city ?one|crit |synergie|proman|start people|samsic|gojob|side|indy/i],
  ['salary', /salaire|payroll|paie|wage/i],
];
const TRANSFER = /pocket|coffre|vault|[ée]pargne|savings|to eur|from eur|exchanged|change de devise|top-?up|recharge|virement interne|transfer to|transfert vers|vers (le |mon )?compte/i;

export const normKey = (label) => String(label || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/\d{2,}|\*|#/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40);

export function categorize(t) {
  const learned = store.settings().categoryRules[normKey(t.label)];
  if (learned) return learned;
  if (t.internal) return 'transfer';
  const text = `${t.label} ${t.info || ''}`;
  if (TRANSFER.test(text)) return 'transfer';
  const rules = t.kind === 'income' ? INCOME_RULES : RULES;
  for (const [cat, re] of rules) if (re.test(text)) return cat;
  return t.kind === 'income' ? 'otherIncome' : 'other';
}

// ---------- Import ----------
function importBank(data) {
  const existing = new Map(store.all('transactions').filter((t) => t.source === 'revolut').map((t) => [t.id, t]));
  const incoming = new Set();
  const records = (data.transactions || []).map((t) => {
    const id = `rv-${t.id}`;
    incoming.add(id);
    const prev = existing.get(id);
    return {
      id, source: 'revolut', bankId: t.id, account: t.account,
      kind: t.kind, amount: t.amount, date: t.date, label: t.label, info: t.info || '',
      pending: !!t.pending, internal: !!t.internal,
      // Une catégorie corrigée à la main n'est jamais écrasée.
      category: prev?.categoryLocked ? prev.category : categorize(t),
      categoryLocked: !!prev?.categoryLocked,
    };
  });
  store.upsertMany('transactions', records);
  // Opérations « en attente » disparues : la banque les a remplacées ou annulées.
  existing.forEach((t, id) => { if (!incoming.has(id) && !t.deletedAt) store.remove('transactions', id); });
  store.replaceAll('bankAccounts', (data.accounts || []).map((a) => ({
    id: a.uid, name: a.name, product: a.product, type: a.type, currency: a.currency,
    ibanEnd: a.iban ? a.iban.slice(-4) : null, balance: a.balance?.amount ?? null, balanceAt: a.balance?.at || null,
  })));
  store.setSettings({ bank: { ...store.settings().bank, lastPull: new Date().toISOString(), updatedAt: data.updated_at || null, validUntil: data.valid_until || null, status: data.status || 'ok', errors: data.errors || [] } });
}

let pulling = null;
// Lit le dernier fichier chiffré (aucun appel à la banque).
export function pull() {
  if (!isConfigured()) return Promise.resolve(false);
  pulling ??= (async () => {
    try {
      const box = await readJSON('data/banque.enc');
      if (!box) return false;
      let data;
      try { data = await decryptJSON(box, store.secrets().passphrase); }
      catch { throw new BankError('bad_passphrase'); }
      importBank(data);
      return true;
    } finally { pulling = null; }
  })();
  return pulling;
}

// Demande une lecture immédiate à la banque, puis importe.
export async function refresh(onStep) {
  await runWorkflow({ action: 'sync' }, onStep);
  return pull();
}

// Étape 1 de la connexion : obtenir le lien Revolut et y aller.
export async function connect(onStep) {
  await runWorkflow({ action: 'auth' }, onStep);
  const auth = await readJSON('data/auth.json');
  if (!auth?.url || auth.used) throw new BankError('no_auth_url');
  try { sessionStorage.setItem('oree-bank-state', auth.state); } catch {}
  location.href = auth.url;
}

// Étape 2 (page banque.html) : échanger le code contre un accès de 180 jours.
export async function finish({ code, state }, onStep) {
  const auth = await readJSON('data/auth.json');
  if (!auth?.state || auth.state !== state) throw new BankError('bad_state');
  await runWorkflow({ action: 'session', code }, onStep);
  return pull();
}

// Pull automatique à l'ouverture et au retour sur l'appli (au plus toutes les 5 minutes).
export function autoPull() {
  const last = Date.parse(store.settings().bank.lastPull || 0);
  if (!isConfigured() || Date.now() - last < 5 * 60_000) return;
  pull().catch(() => {});
}

export function consentDaysLeft() {
  const v = store.settings().bank.validUntil;
  return v ? Math.ceil((Date.parse(v) - Date.now()) / 864e5) : null;
}

// Mémorise une correction de catégorie pour toutes les opérations du même libellé.
export function learnCategory(tx, category) {
  const key = normKey(tx.label);
  store.setSettings({ categoryRules: { ...store.settings().categoryRules, [key]: category } });
  const same = store.all('transactions').filter((t) => t.source === 'revolut' && !t.categoryLocked && normKey(t.label) === key && t.id !== tx.id);
  store.upsertMany('transactions', [{ id: tx.id, category, categoryLocked: true }, ...same.map((t) => ({ id: t.id, category }))]);
}
