import AsyncStorage from '@react-native-async-storage/async-storage';
import _ from 'lodash';

import type { BookSort } from '@/types/book-filters';
import { createState } from '@/utils/state';
import { useEvent } from '@/utils/use-event';

const INITIAL_BOOKS_COUNT = 80;
const INITIAL_SORT: BookSort = { field: 'title', desc: false };
const INITIAL_YEAR = 2012;

const INITIAL_SETTINGS = <const>{
  userId: null,
  totalBooks: INITIAL_BOOKS_COUNT,
  challengePaper: 0,
  challengeAudio: 0,
  challengeWithoutTranslation: 0,
  withFantlab: false,
  saveDateInChangeStatus: false,
  audio: false,
  withoutTranslation: false,
  paper: false,
  persistState: false,
  topRate: false,
  defaultSort: INITIAL_SORT,
  mode: null,
  authors: false,
  fantlabAuth: '',
  minYear: INITIAL_YEAR,
  selectNextBook: false,
};

/** Broad shape of persisted/app settings; literal values in `INITIAL_SETTINGS` are defaults. */
export interface SettingsData {
  userId: string | null;
  totalBooks: number;
  challengePaper: number;
  challengeAudio: number;
  challengeWithoutTranslation: number;
  withFantlab: boolean;
  saveDateInChangeStatus: boolean;
  audio: boolean;
  withoutTranslation: boolean;
  paper: boolean;
  persistState: boolean;
  topRate: boolean;
  defaultSort: BookSort;
  mode: 'light' | 'dark' | null;
  authors: boolean;
  fantlabAuth: string;
  minYear: number;
  selectNextBook: boolean;
}

export type Setting = keyof typeof INITIAL_SETTINGS;
export type NumericSetting =
  | 'totalBooks'
  | 'challengePaper'
  | 'challengeAudio'
  | 'challengeWithoutTranslation'
  | 'minYear';
export const SETTINGS_FIELDS = Object.keys(INITIAL_SETTINGS);

export const [settings, useSetting] = createState<SettingsData>(INITIAL_SETTINGS);
export function useSettingState<K extends Setting>(field: K) {
  const value = useSetting(field);
  const setValue = useEvent((newValue: SettingsData[K]) => settings.set(field, newValue));

  return <const>[value, setValue];
}

export function resetSettings() {
  settings.multiSet(INITIAL_SETTINGS);

  return AsyncStorage.clear();
}

export function serialize() {
  return _.pickBy(settings, (value: any, key: any) => {
    if (!SETTINGS_FIELDS.includes(key)) return false;
    if (key in INITIAL_SETTINGS) return !_.isEqual(value, (INITIAL_SETTINGS as Record<string, unknown>)[key]);

    return Boolean(value);
  });
}
