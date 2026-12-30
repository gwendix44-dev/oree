// Orée — pages des sections pas encore construites : honnêtes sur leur état.
import { t } from '../i18n.js';
import { icon } from '../icons.js';
import * as F from '../forms.js';
import { SECTION, sectionColor } from '../theme.js';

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

const READY_ICON = { event: 'planning', task: 'task', reminder: 'bell', habit: 'repeat', priority: 'star', transaction: 'wallet', goal: 'goals', water: 'drop', sleep: 'moon', weight: 'scale' };

export function render(route) {
  const s = SECTIONS[route];
  return `<section class="soon">
    <span class="pill xl" style="--pc:${sectionColor(route)}">${icon(SECTION[route].icon)}</span>
    <h1 class="large-title">${t(`nav.${route}`)}</h1>
    <span class="soon-phase">${t('soon.phase', { n: s.phase })}</span>
    <p class="soon-text">${t(`soon.${route}`)}</p>
    ${s.ready.length ? `<div class="soon-ready">
      <p class="group-foot">${t('soon.already')}</p>
      <div class="group">${s.ready.map(([k]) => `<button type="button" class="row" data-action="soon-open" data-kind="${k}">
        <span class="pill" style="--pc:${sectionColor(route)}">${icon(READY_ICON[k] || 'plus')}</span>
        <span class="row-main"><span class="row-title">${t(LABEL[k] || `qa.${k}`)}</span></span>${icon('plus', 'chev')}</button>`).join('')}</div>
    </div>` : ''}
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
