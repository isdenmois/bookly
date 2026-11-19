import React, { useCallback } from 'react';
import { useSetting } from 'services/settings';
import { settings } from 'services';
import { applyThemeMode } from 'styles';
import { EditableListItem } from 'modals/book-filters/components/editable-list-item';

const ITEMS: any = {
  auto: 'Автоматически',
  dark: 'Темная',
  light: 'Светлая',
};

export function ThemeSelector() {
  const value = useSetting('mode') || 'auto';
  const setField = useCallback((mode: 'auto' | 'light' | 'dark') => {
    const next = mode === 'auto' ? null : mode;

    settings.set('mode', next);
    applyThemeMode(next);
  }, []);

  return <EditableListItem title='settings.mode' fields={ITEMS} value={value} onChange={setField} />;
}
