export type ColorTheme =
  | 'forest-green'
  | 'rose-gold'
  | 'deep-plum'
  | 'volcanic-red'
  | 'arctic-blue'
  | 'aurora'
  | 'golden-hour';

export type Mode = 'light' | 'dark' | 'system';

export interface ThemeState {
  colorTheme: ColorTheme;
  mode:       Mode;
}

export const COLOR_THEMES: ColorTheme[] = [
  'forest-green',
  'rose-gold',
  'deep-plum',
  'volcanic-red',
  'arctic-blue',
  'aurora',
  'golden-hour',
];

export const MODES: Mode[] = ['light', 'dark', 'system'];

export const COLOR_THEME_LABELS: Record<ColorTheme, string> = {
  'forest-green':  'Forest Green',
  'rose-gold':     'Rose Gold',
  'deep-plum':     'Deep Plum',
  'volcanic-red':  'Volcanic Red',
  'arctic-blue':   'Arctic Blue',
  'aurora':        'Midnight Aurora',
  'golden-hour':   'Golden Hour',
};

export const MODE_LABELS: Record<Mode, string> = {
  light:  'Light',
  dark:   'Dark',
  system: 'System',
};

const KEY_MODE  = 'nirast-mode';
const KEY_COLOR = 'nirast-color-theme';

export function resolveMode(mode: Mode): 'light' | 'dark' {
  if (mode !== 'system') return mode;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function applyTheme(state: ThemeState): void {
  const el = document.documentElement;
  el.setAttribute('data-mode',        resolveMode(state.mode));
  el.setAttribute('data-color-theme', state.colorTheme);
}

export function saveTheme(state: ThemeState): void {
  try {
    localStorage.setItem(KEY_MODE,  state.mode);
    localStorage.setItem(KEY_COLOR, state.colorTheme);
  } catch { /* localStorage unavailable */ }
}

export function loadTheme(): ThemeState {
  let mode:       Mode       = 'system';
  let colorTheme: ColorTheme = 'forest-green';
  try {
    const storedMode  = localStorage.getItem(KEY_MODE)  as Mode       | null;
    const storedColor = localStorage.getItem(KEY_COLOR) as ColorTheme | null;
    if (MODES.includes(storedMode  as Mode))               mode       = storedMode!;
    if (COLOR_THEMES.includes(storedColor as ColorTheme))  colorTheme = storedColor!;
  } catch { /* localStorage unavailable */ }
  return { mode, colorTheme };
}

export function toggleMode(current: ThemeState): ThemeState {
  const resolved = resolveMode(current.mode);
  return { ...current, mode: resolved === 'dark' ? 'light' : 'dark' };
}

export function watchOsMode(callback: (isDark: boolean) => void): () => void {
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  const handler = (e: MediaQueryListEvent) => callback(e.matches);
  mq.addEventListener('change', handler);
  return () => mq.removeEventListener('change', handler);
}

export function watchStorage(callback: (state: ThemeState) => void): () => void {
  const handler = (e: StorageEvent) => {
    if (e.key === KEY_MODE || e.key === KEY_COLOR) callback(loadTheme());
  };
  window.addEventListener('storage', handler);
  return () => window.removeEventListener('storage', handler);
}
