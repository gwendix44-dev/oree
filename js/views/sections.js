// Orée — pages des sections pas encore construites : honnêtes sur leur état.
import { t } from '../i18n.js';
import { icon } from '../icons.js';
import * as F from '../forms.js';

export const SECTIONS = {
  planning: { icon: 'planning', phase: 2, ready: [['event', 'planning'], ['task', 'task'], ['reminder', 'bell']] },
  personal: { icon: 'personal', phase: 2, ready: [['habit', 'repeat'], ['priority', 'star']] },
  work: { icon: 'work', phase: 2, ready: [['task', 'task']] },
  finance: { icon: 'finance', phase: 3, ready: [['transaction', 'finance']] },
  health: { icon: 'health', phase: 3, ready: [['water', 'drop'], ['sleep', 'moon'], ['weight', 'scale']] },
  goals: { icon: 'goals', phase: 3, ready: [['goal', 'goals']] },
  vision: { icon: 'vision', phase: 4, ready: [] },
  learning: { icon: 'learning', phase: 4, ready: [] },
  travel: { icon: 'travel', phase: 4, ready: [] },
  reviews: { icon: 'reviews', phase: 5, ready: [] },
};

const LABEL = { sleep: 'health.sleep', weight: 'health.weight' };

export function render(route) {
  const s = SECTIONS[route];
  return `<section class="soon">
    <div class="soon-mark" aria-hidden="true">${icon(s.icon)}</div>
    <h1 class="page-title">${t(`nav.${route}`)}</h1>
    <p class="soon-phase">${t('soon.phase', { n: s.phase })}</p>
    <p class="soon-text">${t(`soon.${route}`)}</p>
    ${s.ready.length ? `<div class="soon-ready">
      <p class="w-sub">${t('soon.already')}</p>
      <div class="soon-actions">${s.ready.map(([k, ic]) => `<button type="button" class="btn btn-soft" data-action="soon-open" data-kind="${k}">${icon(ic)}<span>${t(LABEL[k] || `qa.${k}`)}</span></button>`).join('')}</div>
    </div>` : ''}
    <button type="button" class="link-btn" data-action="go" data-route="home">${icon('home')}<span>${t('soon.go')}</span></button>
  </section>`;
}

export function handleAction(action, el) {
  if (action !== 'soon-open') return false;
  const map = {
    event: () => F.editEvent(), task: () => F.editTask(), reminder: () => F.editReminder(), habit: () => F.editHabit(),
    priority: () => F.editPriority(), transaction: () => F.editTransaction(), goal: () => F.newGoal(),
    water: () => F.addWater(250), sleep: () => F.logHealth('sleep'), weight: () => F.logHealth('weight'),
  };
  map[el.dataset.kind]?.();
  if (el.dataset.kind === 'water') import('../ui.js').then((u) => u.toast('+ 250 ml'));
  return true;
}
