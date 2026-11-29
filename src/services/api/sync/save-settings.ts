import type { SettingsData } from '@/services/settings';

import { api } from '../base/api';

type SaveSettings = (data: { body: Partial<SettingsData> }) => Promise<void>;

export default api
  .put<SaveSettings>('/:userId/settings.json')
  .contentType('application/json')
  .response<void>(() => undefined);
