// Orée — couleurs par section et par catégorie (style Apple : une couleur, une pastille).
export const SECTION = {
  home: { color: 'coral', icon: 'sun' },
  planning: { color: 'blue', icon: 'planning' },
  personal: { color: 'purple', icon: 'personal' },
  work: { color: 'indigo', icon: 'briefcase' },
  finance: { color: 'green', icon: 'wallet' },
  health: { color: 'pink', icon: 'heart' },
  goals: { color: 'orange', icon: 'goals' },
  vision: { color: 'yellow', icon: 'star' },
  learning: { color: 'teal', icon: 'learning' },
  travel: { color: 'cyan', icon: 'plane' },
  reviews: { color: 'gray', icon: 'reviews' },
  settings: { color: 'gray', icon: 'settings' },
};

export const CATEGORY = {
  food: { color: 'orange', icon: 'fork' },
  subscriptions: { color: 'purple', icon: 'repeat' },
  transport: { color: 'blue', icon: 'train' },
  travel: { color: 'cyan', icon: 'plane' },
  leisure: { color: 'pink', icon: 'ticket' },
  shopping: { color: 'indigo', icon: 'bag' },
  health: { color: 'red', icon: 'heart' },
  other: { color: 'gray', icon: 'menu' },
  transfer: { color: 'gray', icon: 'arrows' },
  salary: { color: 'green', icon: 'wallet' },
  missions: { color: 'teal', icon: 'briefcase' },
  gift: { color: 'yellow', icon: 'gift' },
  otherIncome: { color: 'mint', icon: 'download' },
};

export const cvar = (name) => `var(--c-${name})`;
export const sectionColor = (s) => cvar(SECTION[s]?.color || 'gray');
export const catColor = (c) => cvar(CATEGORY[c]?.color || 'gray');
