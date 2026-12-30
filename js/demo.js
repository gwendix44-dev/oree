// Orée — données de démonstration fictives, toutes marquées demo:true.
import * as store from './store.js';
import * as calc from './calc.js';
import { lang } from './i18n.js';

export function loadDemo() {
  const fr = lang() === 'fr';
  const k = calc.todayKey();
  const d = (n) => calc.addDays(k, n);
  const add = (col, data) => store.add(col, { ...data, demo: true });
  const L = (a, b) => (fr ? a : b);

  add('priorities', { title: L('Terminer la présentation du projet', 'Finish the project presentation'), day: k, done: true, order: 0 });
  add('priorities', { title: L('Appeler la banque', 'Call the bank'), day: k, done: false, order: 1 });
  add('priorities', { title: L('Séance de sport de 30 min', '30-minute workout'), day: k, done: false, order: 2 });

  add('tasks', { title: L('Envoyer la facture de décembre', 'Send the December invoice'), due: d(-1), priority: 'high' });
  add('tasks', { title: L('Réserver le train pour Lyon', 'Book the train to Lyon'), due: k, priority: 'normal' });
  add('tasks', { title: L('Trier les photos du dernier voyage', 'Sort photos from the last trip'), due: k, priority: 'low', doneAt: new Date().toISOString() });
  add('tasks', { title: L('Mettre à jour le CV', 'Update the CV'), due: d(2), priority: 'normal' });
  add('tasks', { title: L('Lire le chapitre 4', 'Read chapter 4'), due: null, priority: 'low' });

  const habits = [L('Boire un verre d’eau au réveil', 'Glass of water on waking'), L('Lire 10 pages', 'Read 10 pages'), L('Pas d’écran après 23 h', 'No screens after 11 pm'), L('Sport', 'Workout')]
    .map((name) => add('habits', { name, archived: false }));
  const pattern = [[1, 1, 1, 1, 0, 1, 1], [1, 0, 1, 1, 1, 1, 0], [0, 1, 1, 0, 1, 1, 0], [1, 0, 1, 0, 1, 0, 1]];
  habits.forEach((h, i) => pattern[i].forEach((on, j) => { if (on) add('habitLogs', { habitId: h.id, day: d(j - 6) }); }));

  add('events', { title: L('Réunion de projet', 'Project meeting'), date: k, start: '14:00', end: '15:00', place: L('Bureau', 'Office') });
  add('events', { title: L('Dîner avec des amis', 'Dinner with friends'), date: k, start: '19:30', end: '21:30' });
  add('events', { title: L('Dentiste', 'Dentist'), date: d(2), start: '10:30', end: '11:00' });
  add('events', { title: L('Train pour Lyon', 'Train to Lyon'), date: d(4), start: '08:12', end: '10:20', place: L('Gare', 'Station') });

  add('reminders', { text: L('Payer l’abonnement téléphone', 'Pay the phone plan'), at: `${d(1)}T09:00`, done: false });
  add('reminders', { text: L('Préparer le sac pour Lyon', 'Pack for Lyon'), at: `${d(3)}T20:00`, done: false });

  const m = k.slice(0, 8);
  const day = (n) => `${m}${String(Math.min(n, Number(k.slice(8)))).padStart(2, '0')}`;
  add('transactions', { kind: 'income', amount: 124000, date: day(3), label: L('Salaire', 'Salary'), category: 'salary' });
  add('transactions', { kind: 'expense', amount: 13000, date: day(1), label: L('Abonnements', 'Subscriptions'), category: 'subscriptions' });
  add('transactions', { kind: 'expense', amount: 4850, date: day(8), label: L('Courses', 'Groceries'), category: 'food' });
  add('transactions', { kind: 'expense', amount: 7900, date: day(12), label: L('Billet de train', 'Train ticket'), category: 'travel' });
  add('transactions', { kind: 'expense', amount: 2300, date: day(20), label: L('Cinéma et sortie', 'Cinema night'), category: 'leisure' });

  add('health', { type: 'water', value: 250, day: k });
  add('health', { type: 'water', value: 250, day: k });
  add('health', { type: 'water', value: 250, day: k });
  [6.5, 7, 8, 6, 7.5, 8.5, 7.5].forEach((v, i) => add('health', { type: 'sleep', value: v, day: d(i - 6) }));
  [71.8, 71.5, 71.6, 71.1, 70.9, 70.8, 70.4].forEach((v, i) => add('health', { type: 'weight', value: v, day: d(i * 4 - 26) }));

  const g1 = add('goals', { title: L('Courir 10 km', 'Run 10 km'), description: '', horizon: 'medium', domain: 'health', priority: 'high', deadline: d(75), status: 'active' });
  [L('Courir 3 km sans pause', 'Run 3 km non-stop'), L('Courir 5 km', 'Run 5 km'), L('Courir 7 km', 'Run 7 km'), L('Courir 10 km', 'Run 10 km')]
    .forEach((s, i) => add('steps', { goalId: g1.id, title: s, done: i < 1, order: i }));
  const g2 = add('goals', { title: L('Constituer une épargne de précaution', 'Build an emergency fund'), description: '', horizon: 'long', domain: 'finance', priority: 'normal', deadline: d(300), status: 'active' });
  [L('Ouvrir un compte épargne', 'Open a savings account'), L('Virement automatique mensuel', 'Monthly automatic transfer'), L('Atteindre trois mois de dépenses', 'Reach three months of expenses')]
    .forEach((s, i) => add('steps', { goalId: g2.id, title: s, done: i < 2, order: i }));
  const g3 = add('goals', { title: L('Apprendre les bases de l’espagnol', 'Learn basic Spanish'), description: '', horizon: 'short', domain: 'learning', priority: 'normal', deadline: d(40), status: 'active' });
  [L('500 mots courants', '500 common words'), L('Conjugaison du présent', 'Present tense'), L('Compréhension orale', 'Listening'), L('Première conversation', 'First conversation')]
    .forEach((s, i) => add('steps', { goalId: g3.id, title: s, done: i < 2, order: i }));
}
