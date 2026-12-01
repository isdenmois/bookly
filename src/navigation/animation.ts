import type { NativeStackNavigationOptions } from '@react-navigation/native-stack';

import { IS_E2E } from '@/services/config';

/**
 * E2E runs without screen transitions: Detox treats an in-flight animation as
 * "not idle", so every push, pop and modal dismissal would otherwise cost a
 * few hundred milliseconds. Tab switches are not animated by default.
 */
export const stackAnimation: NativeStackNavigationOptions['animation'] = IS_E2E ? 'none' : 'default';

/** Modals keep their old sheet-like entrance; e2e builds drop it like every other transition. */
export const modalAnimation: NativeStackNavigationOptions['animation'] = IS_E2E ? 'none' : 'slide_from_bottom';
