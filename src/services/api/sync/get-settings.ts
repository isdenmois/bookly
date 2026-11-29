import type { SettingsData } from '@/services/settings';

import { api } from '../base/api';

type GetSettings = () => Promise<SettingsData>;

export default api.get<GetSettings>('/:userId/settings.json');
