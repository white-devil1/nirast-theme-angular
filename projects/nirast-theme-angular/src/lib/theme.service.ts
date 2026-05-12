import { Injectable, signal, computed } from '@angular/core';
import {
  ThemeState, ColorTheme, Mode,
  applyTheme, saveTheme, loadTheme, resolveMode,
  toggleMode as _toggleMode, watchStorage, watchOsMode,
} from './theme-core';

export type { ColorTheme, Mode, ThemeState };

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly _state = signal<ThemeState>(loadTheme());

  readonly isDark     = computed(() => resolveMode(this._state().mode) === 'dark');
  readonly colorTheme = computed(() => this._state().colorTheme);
  readonly mode       = computed(() => this._state().mode);

  constructor() {
    applyTheme(this._state());

    watchStorage((newState) => {
      this._state.set(newState);
      applyTheme(newState);
    });

    watchOsMode(() => {
      if (this._state().mode === 'system') applyTheme(this._state());
    });
  }

  toggleMode(): void {
    const next = _toggleMode(this._state());
    this._state.set(next);
    applyTheme(next);
    saveTheme(next);
  }

  setMode(mode: Mode): void {
    const next = { ...this._state(), mode };
    this._state.set(next);
    applyTheme(next);
    saveTheme(next);
  }

  setColorTheme(colorTheme: ColorTheme): void {
    const next = { ...this._state(), colorTheme };
    this._state.set(next);
    applyTheme(next);
    saveTheme(next);
  }

  applyState(partial: Partial<ThemeState>): void {
    const next = { ...this._state(), ...partial };
    this._state.set(next);
    applyTheme(next);
    saveTheme(next);
  }
}
