import { api } from './api';
import { SyncService } from './sync';

export { database } from '@/store';

export { api } from './api';
export { t } from './i18n';
export { getNavigation, openModal } from './navigation';
export { settings, useSetting } from './settings';

export const syncService = new SyncService(api);
