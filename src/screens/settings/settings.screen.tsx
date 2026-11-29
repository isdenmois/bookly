import { useEffect } from 'react';
import { ScrollView } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Screen } from '@/components';
import type { Setting } from '@/services/settings';
import { saveSettings } from '@/services/settings-sync';

import { BookListSort } from './components/book-list-sort';
import { LanguageSelector } from './components/language-selector';
import { SettingsEditor } from './components/settings-param-editor';
import { SettingsParamToggler } from './components/settings-param-toggler';
import { ThemeSelector } from './components/theme-selector';

enum SettingType {
  Editor,
  Toggler,
}

type SettingLine = {
  type: SettingType;
  param: Setting;
};

const COMPONENTS: Record<SettingType, any> = {
  [SettingType.Editor]: SettingsEditor,
  [SettingType.Toggler]: SettingsParamToggler,
};

const LINES: SettingLine[] = [
  { type: SettingType.Editor, param: 'minYear' },
  { type: SettingType.Toggler, param: 'withFantlab' },
  { type: SettingType.Toggler, param: 'saveDateInChangeStatus' },
  { type: SettingType.Toggler, param: 'audio' },
  { type: SettingType.Toggler, param: 'withoutTranslation' },
  { type: SettingType.Toggler, param: 'paper' },
  { type: SettingType.Toggler, param: 'topRate' },
  { type: SettingType.Toggler, param: 'authors' },
  { type: SettingType.Toggler, param: 'selectNextBook' },
];

export function SettingsScreen() {
  useEffect(() => {
    saveSettings();
  }, []);

  return (
    <Screen safeBottom>
      <ScrollView contentContainerStyle={styles.content}>
        {LINES.map(line => {
          const Component = COMPONENTS[line.type];

          return <Component key={line.param} title={`settings.${line.param}`} param={line.param} />;
        })}

        <LanguageSelector />
        <ThemeSelector />
        <BookListSort />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 15,
  },
});
