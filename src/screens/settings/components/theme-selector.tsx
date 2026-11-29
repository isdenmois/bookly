import { EditableListItem } from '@/modals/book-filters/components/editable-list-item';
import { settings } from '@/services';
import { useSetting } from '@/services/settings';
import { applyThemeMode } from '@/styles';
import { useEvent } from '@/utils/use-event';

const ITEMS: any = {
  auto: 'Автоматически',
  dark: 'Темная',
  light: 'Светлая',
};

export function ThemeSelector() {
  const value = useSetting('mode') || 'auto';
  const setField = useEvent((mode: 'auto' | 'light' | 'dark') => {
    const next = mode === 'auto' ? null : mode;

    settings.set('mode', next);
    applyThemeMode(next);
  });

  const onChange = (next: string) => {
    if (next === 'auto' || next === 'light' || next === 'dark') {
      setField(next);
    }
  };

  return <EditableListItem title='settings.mode' fields={ITEMS} value={value} onChange={onChange} />;
}
