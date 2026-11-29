import { useState } from 'react';

import { ListItem } from '@/components';
import type { NumericSetting } from '@/services/settings';
import { settings } from '@/services/settings';
import { useEvent } from '@/utils/use-event';

interface Props {
  title: string;
  param: NumericSetting;
}

export function SettingsEditor({ title, param }: Props) {
  const [value, setValue] = useState(settings[param].toString());
  const save = useEvent(() => +value >= 0 && settings.set(param, +value));

  return (
    <ListItem
      label={title}
      keyboardType='decimal-pad'
      value={value}
      onChange={setValue}
      onSubmit={save}
      onBlur={save}
    />
  );
}
