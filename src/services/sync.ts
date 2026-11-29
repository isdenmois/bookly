import { synchronize } from '@nozbe/watermelondb/sync';
import { getLastPulledAt } from '@nozbe/watermelondb/sync/impl';

import { database } from '@/store';

import type { API } from './api';
import type { SyncChanges } from './api/sync/types';
import { settings } from './settings';
import { loadSettings } from './settings-sync';

export class SyncService {
  database = database;
  api: API;

  constructor(api: API) {
    this.api = api;
  }

  lastPulledAt: number = 0;

  async sync() {
    if (!settings.userId) {
      return;
    }

    await synchronize(this as any);
    await loadSettings();

    this.lastPulledAt = (await getLastPulledAt(database)) ?? 0;
  }

  pullChanges = async ({ lastPulledAt }: { lastPulledAt: number }) => {
    const changes = await this.api.fetchChanges(lastPulledAt);

    return { changes, timestamp: Date.now() };
  };

  pushChanges = ({ lastPulledAt, changes }: { lastPulledAt: number; changes: SyncChanges }) =>
    this.api.pushChanges(lastPulledAt, changes);
}
