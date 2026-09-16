/* eslint-disable */
// Local replacement for the unmaintained `react-native-dynamic` package.
// Replicates its (patched) API surface on top of React Native's useColorScheme.
import React, { createContext } from 'react';
import { useColorScheme } from 'react-native';

export type Mode = 'light' | 'dark';

export class DynamicValue<L = any, D = L> {
  light: L;
  dark: D;

  constructor(light: L, dark: D) {
    this.light = light;
    this.dark = dark;
  }
}

type Style = Record<string, any>;
type Styles = Record<string, Style>;

function isDynamicValue(value: any): value is DynamicValue<any, any> {
  return value instanceof DynamicValue;
}

function parseStylesFor(styles: Styles, mode: Mode) {
  let containsDynamicValues = false;
  const newStyles: Styles = {};
  for (const i in styles) {
    const style = styles[i];
    const newStyle: Style = {};
    let subContainsDynamicValues;
    for (const i in style) {
      const value = style[i];
      if (isDynamicValue(value)) {
        containsDynamicValues = true;
        subContainsDynamicValues = true;
        newStyle[i] = value[mode];
      } else {
        newStyle[i] = value;
      }
    }
    newStyles[i] = subContainsDynamicValues ? newStyle : style;
  }
  if (!containsDynamicValues && process.env.NODE_ENV !== 'production') {
    console.warn(
      'A DynamicStyleSheet was used without any DynamicValues. Consider replacing with a regular StyleSheet.',
    );
  }
  return newStyles;
}

export class DynamicStyleSheet<T extends Styles = Styles> {
  readonly dark: T;
  readonly light: T;

  constructor(styles: T) {
    this.light = parseStylesFor(styles, 'light') as T;
    this.dark = parseStylesFor(styles, 'dark') as T;
  }
}

function resolve(value: any, mode: Mode): any {
  if (value instanceof DynamicStyleSheet) return value[mode];
  if (value instanceof DynamicValue) return value[mode];
  if (Array.isArray(value)) return value.map(item => resolve(item, mode));
  if (value && typeof value === 'object') {
    const out: Style = {};
    for (const key in value) out[key] = resolve(value[key], mode);
    return out;
  }
  return value;
}

export function useDarkModeContext(): Mode {
  const scheme = useColorScheme();
  return scheme === 'dark' ? 'dark' : 'light';
}

export function useDarkMode(): boolean {
  return useDarkModeContext() === 'dark';
}

export function useDynamicValue(value: any): any {
  return resolve(value, useDarkModeContext());
}

export function useDynamicStyleSheet(ds: DynamicStyleSheet<any>): any {
  return ds[useDarkModeContext()];
}

export const DarkModeContext = createContext<Mode>('light');
export const ColorSchemeContext = createContext<Mode>('light');

export function ColorSchemeProvider({ children }: { children: React.ReactNode }) {
  const mode = useDarkModeContext();
  return React.createElement(
    DarkModeContext.Provider,
    { value: mode },
    React.createElement(ColorSchemeContext.Provider, { value: mode }, children),
  );
}
