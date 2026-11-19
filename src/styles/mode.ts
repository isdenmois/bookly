import { UnistylesRuntime } from 'react-native-unistyles';

export type ThemeMode = 'light' | 'dark' | null;

/**
 * The single place where the persisted theme mode is applied.
 * `null` means "follow the device".
 */
export function applyThemeMode(mode: ThemeMode) {
  if (mode === 'light' || mode === 'dark') {
    UnistylesRuntime.setAdaptiveThemes(false);
    UnistylesRuntime.setTheme(mode);

    return;
  }

  UnistylesRuntime.setAdaptiveThemes(true);
}
