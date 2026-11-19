import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { applyThemeMode } from 'styles';
import { syncService } from 'services';
import { loadLocalSettings } from './settings-sync';
import { i18n } from './i18n';
import { settings } from './settings';

export const Initializator = ({ children }) => {
  const [initing, setIniting] = useState(true);

  useEffect(() => {
    init().finally(() => {
      setIniting(false);
    });
  }, []);

  if (initing) {
    return null;
  }

  return children;
};

async function init() {
  await Promise.all([loadLocalSettings(), i18n.init()]);

  // Apply the persisted mode before the tree renders so launching into dark mode
  // never flashes the light theme.
  applyThemeMode(settings.mode as 'light' | 'dark' | null);
  sync();
}

async function sync() {
  const lastSync: number = +(await AsyncStorage.getItem('lastSync')) || 0;
  const hour = 60 * 60 * 1000;
  const now = Date.now();

  if (now - lastSync > hour) {
    await syncService.sync();
    AsyncStorage.setItem('lastSync', now.toString());
  }
}
